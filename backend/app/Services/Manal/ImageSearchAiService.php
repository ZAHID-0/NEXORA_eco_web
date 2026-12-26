<?php

namespace App\Services\Manal;

use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Throwable;

class ImageSearchAiService
{
    /**
     * Analyze an image with AI and return structured search attributes plus matched product IDs.
     *
     * @param  string  $base64Image  Base64-encoded image bytes
     * @param  string  $mimeType  Image MIME type (e.g. image/jpeg, image/png, image/webp)
     * @param  array<int, string>  $categories  Available store/product categories
     * @param  array<int, array<string, mixed>>  $catalog  Compact list of website products to match against
     * @param  string|null  $hintText  Optional user-provided text hint
     * @return array{
     *     query_text: string,
     *     description: string,
     *     category: string|null,
     *     keywords: array<int, string>,
     *     colors: array<int, string>,
     *     matched_product_ids: array<int, string>,
     *     provider: string,
     *     model: string,
     *     raw: array<string, mixed>
     * }
     */
    public function analyzeImage(
        string $base64Image,
        string $mimeType,
        array $categories = [],
        array $catalog = [],
        ?string $hintText = null,
        ?string $imageName = null,
    ): array {
        $apiKey = trim((string) config('services.image_search.openrouter.api_key', ''));

        if ($apiKey !== '') {
            try {
                return $this->analyzeWithOpenRouter($base64Image, $mimeType, $categories, $catalog, $hintText);
            } catch (Throwable) {
                // Fall back to keyword matching if OpenRouter fails or times out, matching Zahid's assistant.
            }
        }

        return $this->fallbackAnalysis($categories, $catalog, $hintText, $imageName, $apiKey !== '');
    }

    /**
     * Download an external image URL safely (HTTP/HTTPS only, image content-type, max 5MB).
     *
     * @return array{base64: string, mime_type: string}
     */
    public function fetchImageFromUrl(string $url): array
    {
        $parts = parse_url($url);
        $scheme = strtolower($parts['scheme'] ?? '');

        if (! in_array($scheme, ['http', 'https'], true) || empty($parts['host'])) {
            throw new RuntimeException('image_url must be a valid HTTP or HTTPS URL.', 422);
        }

        $timeout = max(5, (int) config('services.image_search.timeout', 30));

        /** @var Response $response */
        $response = Http::timeout($timeout)->get($url);

        if (! $response->successful()) {
            throw new RuntimeException('Could not download the image from the provided URL.', 422);
        }

        $body = $response->body();

        if (strlen($body) === 0 || strlen($body) > 5 * 1024 * 1024) {
            throw new RuntimeException('The image from image_url must be non-empty and at most 5MB.', 422);
        }

        $contentType = strtolower(trim(explode(';', (string) $response->header('Content-Type'))[0]));
        $allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

        if (! in_array($contentType, $allowedTypes, true)) {
            $detected = (new \finfo(FILEINFO_MIME_TYPE))->buffer($body) ?: '';
            if (! in_array($detected, $allowedTypes, true)) {
                throw new RuntimeException('The provided image_url did not return a valid image file.', 422);
            }
            $contentType = $detected;
        }

        if ($contentType === 'image/jpg') {
            $contentType = 'image/jpeg';
        }

        return [
            'base64' => base64_encode($body),
            'mime_type' => $contentType,
        ];
    }

    /**
     * Rank all matching products from the catalog using AI output + weighted attribute scoring.
     *
     * @param  array<int, array<string, mixed>>  $catalog
     * @param  array<string, mixed>  $analysis
     * @return array<int, array<string, mixed>>
     */
    public function matchProducts(array $catalog, array $analysis, ?string $hintText = null): array
    {
        $maxResults = max(1, (int) config('services.image_search.max_results', 24));
        $aiMatchedIds = array_values(array_map('strval', $analysis['matched_product_ids'] ?? []));
        $aiCategory = mb_strtolower(trim((string) ($analysis['category'] ?? '')));
        $keywords = $this->normalizeStringList($analysis['keywords'] ?? []);
        $colors = $this->normalizeStringList($analysis['colors'] ?? []);
        $hintTokens = $hintText ? $this->tokenize($hintText) : [];
        $queryTokens = $this->tokenize((string) ($analysis['query_text'] ?? ''));

        $scored = [];

        foreach ($catalog as $product) {
            if (! is_array($product)) {
                continue;
            }

            $id = (string) ($product['id'] ?? $product['Id_products'] ?? $product['id_product'] ?? '');
            $name = mb_strtolower((string) ($product['name'] ?? $product['title'] ?? ''));
            $category = mb_strtolower((string) ($product['category'] ?? $product['category_name'] ?? ''));
            $description = mb_strtolower((string) ($product['description'] ?? ''));
            $productColors = $this->normalizeStringList($product['colors'] ?? []);
            $colorsText = implode(' ', $productColors);
            $fullText = trim("{$name} {$category} {$description} {$colorsText}");

            $score = 0;
            $matchedOn = [];
            $hasPrimaryMatch = false;

            // 1. Direct AI semantic match (highest signal)
            $aiRank = $id !== '' ? array_search($id, $aiMatchedIds, true) : false;
            if ($aiRank !== false) {
                $score += max(20, 60 - ($aiRank * 4));
                $matchedOn[] = 'ai_match';
                $hasPrimaryMatch = true;
            }

            // 2. Category match
            if ($aiCategory !== '' && $category !== '') {
                if ($category === $aiCategory) {
                    $score += 22;
                    $matchedOn[] = 'category';
                    $hasPrimaryMatch = true;
                } elseif (str_contains($category, $aiCategory) || str_contains($aiCategory, $category)) {
                    $score += 14;
                    $matchedOn[] = 'category';
                    $hasPrimaryMatch = true;
                }
            }

            // 3. Non-color keyword matches across name, category, description, colors
            $matchedKeywords = [];
            foreach ($keywords as $keyword) {
                if (mb_strlen($keyword) < 2 || in_array($keyword, $colors, true)) {
                    continue;
                }
                if (str_contains($name, $keyword)) {
                    $score += 14;
                    $matchedKeywords[] = $keyword;
                    $hasPrimaryMatch = true;
                } elseif (str_contains($category, $keyword)) {
                    $score += 9;
                    $matchedKeywords[] = $keyword;
                    $hasPrimaryMatch = true;
                } elseif (str_contains($colorsText, $keyword)) {
                    $score += 7;
                    $matchedKeywords[] = $keyword;
                } elseif (str_contains($description, $keyword)) {
                    $score += 5;
                    $matchedKeywords[] = $keyword;
                    $hasPrimaryMatch = true;
                }
            }
            if (! empty($matchedKeywords)) {
                $matchedOn[] = 'keywords';
            }

            // 4. Detected color match (boosts relevant matches only)
            foreach ($colors as $color) {
                if (mb_strlen($color) < 3) {
                    continue;
                }
                if (str_contains($colorsText, $color) || str_contains($fullText, $color)) {
                    $score += 6;
                    if (! in_array('color', $matchedOn, true)) {
                        $matchedOn[] = 'color';
                    }
                }
            }

            // 5. Generated query & optional user hint tokens (whole-word matching avoids e.g. "ear" matching "wear")
            foreach (array_unique(array_merge($queryTokens, $hintTokens)) as $token) {
                if (mb_strlen($token) < 3 || in_array($token, $colors, true)) {
                    continue;
                }
                $pattern = '/\b'.preg_quote($token, '/').'\b/iu';
                if (preg_match($pattern, $name) === 1) {
                    $score += 8;
                    $hasPrimaryMatch = true;
                } elseif (preg_match($pattern, $fullText) === 1) {
                    $score += 3;
                    $hasPrimaryMatch = true;
                }
            }

            if ($score > 0 && $hasPrimaryMatch) {
                $item = $product;
                $item['match_score'] = $score;
                $item['matched_on'] = array_values(array_unique($matchedOn));
                $scored[] = $item;
            }
        }

        usort($scored, fn (array $a, array $b) => $b['match_score'] <=> $a['match_score']);

        return array_slice($scored, 0, $maxResults);
    }

    /**
     * Call OpenRouter Vision API (same provider/header pattern as Zahid's AI assistant).
     */
    protected function analyzeWithOpenRouter(
        string $base64Image,
        string $mimeType,
        array $categories,
        array $catalog,
        ?string $hintText,
    ): array {
        $apiKey = (string) config('services.image_search.openrouter.api_key');
        $model = (string) config('services.image_search.openrouter.model', 'openrouter/free');
        $referer = (string) config('services.image_search.openrouter.referer', 'http://localhost:8000');
        $timeout = max(5, (int) config('services.image_search.timeout', 30));

        if ($apiKey === '') {
            throw new RuntimeException(
                'OPENROUTER_API_KEY is not configured in backend/.env.',
                503
            );
        }

        $prompt = $this->buildPrompt($categories, $catalog, $hintText);
        $dataUrl = "data:{$mimeType};base64,{$base64Image}";

        /** @var Response $response */
        $response = Http::timeout($timeout)
            ->withToken($apiKey)
            ->withHeaders([
                'HTTP-Referer' => $referer,
                'X-Title' => 'Nexora Image Search',
            ])
            ->post('https://openrouter.ai/api/v1/chat/completions', [
                'model' => $model,
                'temperature' => 0.2,
                'messages' => [
                    [
                        'role' => 'user',
                        'content' => [
                            ['type' => 'text', 'text' => $prompt],
                            [
                                'type' => 'image_url',
                                'image_url' => ['url' => $dataUrl],
                            ],
                        ],
                    ],
                ],
            ]);

        if (! $response->successful()) {
            $detail = $response->json('error.message') ?? $response->body();
            throw new RuntimeException("OpenRouter Vision API request failed: {$detail}", 502);
        }

        $text = (string) data_get($response->json(), 'choices.0.message.content', '');

        return $this->parseAiJsonResponse($text, 'openrouter', $model);
    }

    /**
     * Local keyword fallback when no AI API key is configured or the external API fails,
     * mirroring Zahid's simple_match fallback pattern.
     */
    protected function fallbackAnalysis(
        array $categories,
        array $catalog,
        ?string $hintText,
        ?string $imageName = null,
        bool $hadApiKey = false,
    ): array {
        $cleanedName = $imageName ? trim((string) preg_replace('/[-_]+/', ' ', $imageName)) : '';
        $combined = trim(implode(' ', array_filter([$hintText, $cleanedName])));
        $tokens = $this->tokenize($combined);

        $matchedCategory = null;
        foreach ($categories as $category) {
            $catLower = mb_strtolower($category);
            foreach ($tokens as $token) {
                if (mb_strlen($token) >= 3 && (str_contains($catLower, $token) || str_contains($token, $catLower))) {
                    $matchedCategory = $category;
                    break 2;
                }
            }
        }

        $matchedIds = [];
        foreach ($catalog as $product) {
            if (! is_array($product) || empty($tokens)) {
                continue;
            }
            $id = (string) ($product['id'] ?? $product['Id_products'] ?? $product['id_product'] ?? '');
            $haystack = mb_strtolower(trim(
                ($product['name'] ?? '').' '.($product['category'] ?? '').' '.($product['description'] ?? '')
            ));
            foreach ($tokens as $token) {
                if (mb_strlen($token) >= 3 && str_contains($haystack, $token)) {
                    if ($id !== '') {
                        $matchedIds[] = $id;
                    }
                    break;
                }
            }
        }

        $queryText = $hintText ?: ($cleanedName !== '' ? $cleanedName : 'uploaded product');

        $description = $hadApiKey
            ? 'Matched locally using keywords (OpenRouter was busy or timed out).'
            : 'Matched locally using keywords (no OPENROUTER_API_KEY configured in backend/.env).';

        return [
            'query_text' => mb_substr($queryText, 0, 255),
            'description' => $description,
            'category' => $matchedCategory,
            'keywords' => array_slice($tokens, 0, 10),
            'colors' => [],
            'matched_product_ids' => array_values(array_unique($matchedIds)),
            'provider' => 'fallback',
            'model' => 'keyword-match',
            'raw' => [
                'mode' => 'fallback',
                'note' => $hadApiKey
                    ? 'OpenRouter request failed or timed out; fell back to keyword matching.'
                    : 'Add OPENROUTER_API_KEY to backend/.env for AI vision matching.',
            ],
        ];
    }

    /**
     * Build the prompt asking the AI to inspect the image and match against NEXORA's catalog.
     */
    protected function buildPrompt(array $categories, array $catalog, ?string $hintText): string
    {
        $categoryList = ! empty($categories)
            ? implode(', ', array_values(array_unique($categories)))
            : 'Tech, Fashion, Accessories, Home, Beauty, Shoes, Handmade, Sports, Stationery';

        $catalogSummary = '';
        if (! empty($catalog)) {
            $compact = array_map(function ($product) {
                return [
                    'id' => (string) ($product['id'] ?? $product['Id_products'] ?? ''),
                    'name' => (string) ($product['name'] ?? ''),
                    'category' => (string) ($product['category'] ?? ''),
                    'colors' => $product['colors'] ?? [],
                    'description' => mb_substr((string) ($product['description'] ?? ''), 0, 120),
                ];
            }, array_slice($catalog, 0, 150));

            $catalogSummary = "\nWebsite product catalog (JSON):\n".json_encode($compact, JSON_UNESCAPED_UNICODE);
        }

        $hintBlock = $hintText
            ? "\nOptional user hint: \"{$hintText}\""
            : '';

        return <<<PROMPT
You are a visual product search assistant for the NEXORA e-commerce marketplace.
Analyze the attached image carefully and identify the main product(s) shown.

Available marketplace categories: {$categoryList}{$hintBlock}{$catalogSummary}

Respond with ONLY a valid JSON object (no markdown, no extra commentary) using this exact schema:
{
  "query_text": "short 2-5 word product search query",
  "description": "one concise sentence describing the product in the image",
  "category": "closest matching category from the available list, or null if none fit",
  "keywords": ["lowercase", "single-word-or-short-phrase", "product", "attributes"],
  "colors": ["dominant", "colors"],
  "matched_product_ids": ["ranked list of matching product IDs from the catalog above, best match first"]
}

Rules:
- Provide 4 to 10 useful lowercase keywords (product type, material, style, use case).
- Only include IDs in matched_product_ids that genuinely match the image from the provided catalog.
- If the catalog is empty or nothing matches closely, return an empty array for matched_product_ids.
PROMPT;
    }

    /**
     * Parse and normalize the JSON response returned by the AI model.
     */
    protected function parseAiJsonResponse(string $rawText, string $provider, string $model): array
    {
        $cleaned = trim($rawText);

        // Strip markdown code fences if a provider wrapped the JSON output
        if (str_starts_with($cleaned, '```')) {
            $cleaned = preg_replace('/^```(?:json)?\s*/i', '', $cleaned) ?? $cleaned;
            $cleaned = preg_replace('/\s*```$/', '', $cleaned) ?? $cleaned;
            $cleaned = trim($cleaned);
        }

        $decoded = json_decode($cleaned, true);

        if (! is_array($decoded)) {
            throw new RuntimeException('AI provider returned an invalid JSON response.', 502);
        }

        $keywords = $this->normalizeStringList($decoded['keywords'] ?? []);
        $colors = $this->normalizeStringList($decoded['colors'] ?? []);
        $matchedIds = array_values(array_unique(array_filter(array_map(
            fn ($value) => is_scalar($value) ? trim((string) $value) : '',
            is_array($decoded['matched_product_ids'] ?? null) ? $decoded['matched_product_ids'] : []
        ))));

        $queryText = trim((string) ($decoded['query_text'] ?? ''));
        if ($queryText === '' && ! empty($keywords)) {
            $queryText = implode(' ', array_slice($keywords, 0, 4));
        }

        $category = isset($decoded['category']) && is_string($decoded['category'])
            ? trim($decoded['category'])
            : null;

        return [
            'query_text' => mb_substr($queryText, 0, 255),
            'description' => trim((string) ($decoded['description'] ?? '')),
            'category' => $category !== '' ? $category : null,
            'keywords' => $keywords,
            'colors' => $colors,
            'matched_product_ids' => $matchedIds,
            'provider' => $provider,
            'model' => $model,
            'raw' => $decoded,
        ];
    }

    /**
     * @param  mixed  $value
     * @return array<int, string>
     */
    protected function normalizeStringList(mixed $value): array
    {
        if (! is_array($value)) {
            return [];
        }

        $items = [];
        foreach ($value as $entry) {
            if (is_scalar($entry)) {
                $normalized = mb_strtolower(trim((string) $entry));
                if ($normalized !== '') {
                    $items[] = $normalized;
                }
            }
        }

        return array_values(array_unique($items));
    }

    /**
     * @return array<int, string>
     */
    protected function tokenize(string $text): array
    {
        $parts = preg_split('/[^\p{L}\p{N}]+/u', mb_strtolower($text)) ?: [];

        return array_values(array_unique(array_filter($parts, fn (string $word) => mb_strlen($word) >= 2)));
    }
}
