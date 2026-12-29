<?php

namespace App\Services\Zahid;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class AssistantService
{
    public function reply(string $message, array $history = []): array
    {
        $stores = DB::table('stores')
            ->leftJoin('categories as store_categories', 'stores.Id_categories', '=', 'store_categories.Id_categories')
            ->get([
                'stores.Id_stores',
                'stores.name',
                'stores.city',
                'stores.description',
                'stores.logo_url',
                'stores.shipping_policy',
                'stores.visit_count',
                'store_categories.name as category',
            ])
            ->map(static fn ($row) => [
                'id' => (string) $row->Id_stores,
                'name' => $row->name,
                'city' => $row->city,
                'category' => $row->category ?? '',
                'description' => $row->description ?? '',
                'logo' => $row->logo_url ?? '',
                'shipping' => $row->shipping_policy ?? '',
                'visits' => (int) ($row->visit_count ?? 0),
            ])
            ->all();

        $products = DB::table('products')
            ->leftJoin('categories as product_categories', 'products.Id_categories', '=', 'product_categories.Id_categories')
            ->where('products.status', 'active')
            ->get([
                'products.id',
                'products.Id_stores',
                'products.name',
                'products.price',
                'products.old_price',
                'products.stock',
                'products.image_url',
                'products.label',
                'products.description',
                'product_categories.name as category',
            ])
            ->map(static fn ($row) => [
                'id' => (string) $row->id,
                'storeId' => (string) $row->Id_stores,
                'name' => $row->name,
                'category' => $row->category ?? '',
                'price' => (float) $row->price,
                'oldPrice' => $row->old_price !== null ? (float) $row->old_price : null,
                'stock' => (int) $row->stock,
                'image' => $row->image_url ?? '',
                'label' => $row->label,
                'description' => $row->description ?? '',
            ])
            ->all();

        // Send compact catalog (without image URLs/base64) to keep AI fast and cheap.
        $aiStores = array_map(static fn ($s) => [
            'id' => $s['id'],
            'name' => $s['name'],
            'city' => $s['city'],
            'category' => $s['category'],
            'description' => $s['description'],
        ], $stores);

        $aiProducts = array_map(static fn ($p) => [
            'id' => $p['id'],
            'storeId' => $p['storeId'],
            'name' => $p['name'],
            'category' => $p['category'],
            'price' => $p['price'],
            'stock' => $p['stock'],
            'label' => $p['label'],
            'description' => $p['description'],
        ], $products);

        $phpResult = $this->replyWithPhp($message, $history, $aiStores, $aiProducts);

        return $this->attachDetails($phpResult, $stores, $products);
    }

    private function replyWithPhp(string $message, array $history, array $stores, array $products): array
    {
        $trimmed = trim($message);
        if ($trimmed === '') {
            return [
                'reply' => 'Tell me what you are looking for.',
                'suggestionType' => 'none',
                'products' => [],
                'stores' => [],
                'engine' => 'keyword',
            ];
        }

        if ($stores === [] && $products === []) {
            return [
                'reply' => 'There are no stores or products available yet.',
                'suggestionType' => 'none',
                'products' => [],
                'stores' => [],
                'engine' => 'keyword',
            ];
        }

        $apiKey = trim((string) config('services.openrouter.api_key', ''));
        if ($apiKey !== '') {
            try {
                $model = trim((string) config('services.openrouter.model', '')) ?: 'openrouter/free';
                $referer = (string) config('app.url', 'http://localhost:8000');
                $systemPrompt = "You are Nexora's shopping assistant. Help the shopper find products, stores, or both "
                    ."using ONLY the catalog below. Prices are in Mad. Do not invent IDs.\n\n"
                    ."Reply with ONLY valid JSON:\n"
                    .'{"reply": "short helpful answer", "suggestionType": "product|store|both|none", '
                    .'"products": [{"id": "id", "reason": "short reason"}], '
                    .'"stores": [{"id": "id", "reason": "short reason"}]}\n\n'
                    .'STORES:\n'.json_encode($stores, JSON_UNESCAPED_UNICODE)."\n\n"
                    .'PRODUCTS:\n'.json_encode($products, JSON_UNESCAPED_UNICODE);

                $messages = [['role' => 'system', 'content' => $systemPrompt]];
                foreach (array_slice($history, -6) as $msg) {
                    $messages[] = [
                        'role' => ($msg['role'] ?? 'user') === 'assistant' ? 'assistant' : 'user',
                        'content' => (string) ($msg['content'] ?? ''),
                    ];
                }
                $messages[] = ['role' => 'user', 'content' => $trimmed];

                $response = Http::timeout(15)
                    ->withHeaders([
                        'Authorization' => 'Bearer '.$apiKey,
                        'HTTP-Referer' => $referer,
                        'X-Title' => 'Nexora Shopping Assistant',
                    ])
                    ->post('https://openrouter.ai/api/v1/chat/completions', [
                        'model' => $model,
                        'messages' => $messages,
                        'temperature' => 0.4,
                    ]);

                if ($response->successful()) {
                    $content = (string) data_get($response->json(), 'choices.0.message.content', '');
                    $parsed = $this->parseJsonObject($content);
                    if (is_array($parsed) && ! empty($parsed['reply'])) {
                        return $this->cleanResult($parsed, $stores, $products, 'openrouter');
                    }
                }
                Log::warning('OpenRouter did not return a usable assistant response.', [
                    'status' => $response->status(),
                ]);
            } catch (Throwable $exception) {
                Log::warning('OpenRouter assistant request failed; using local matching.', [
                    'exception' => $exception::class,
                ]);
            }
        }

        return $this->simpleMatch($trimmed, $stores, $products);
    }

    private function parseJsonObject(string $text): array
    {
        $cleaned = trim($text);
        if (str_starts_with($cleaned, '```')) {
            $cleaned = preg_replace('/^```(?:json)?\s*/i', '', $cleaned) ?? $cleaned;
            $cleaned = preg_replace('/\s*```$/', '', $cleaned) ?? $cleaned;
        }
        $decoded = json_decode($cleaned, true);
        if (is_array($decoded)) {
            return $decoded;
        }
        if (preg_match('/\{.*\}/s', $cleaned, $matches) === 1) {
            $decoded = json_decode($matches[0], true);
            if (is_array($decoded)) {
                return $decoded;
            }
        }

        return [];
    }

    private function cleanResult(array $raw, array $stores, array $products, string $engine): array
    {
        $validProductIds = array_flip(array_map(static fn ($p) => (string) ($p['id'] ?? ''), $products));
        $validStoreIds = array_flip(array_map(static fn ($s) => (string) ($s['id'] ?? ''), $stores));

        $matchedProducts = [];
        foreach (array_slice($raw['products'] ?? [], 0, 4) as $item) {
            if (is_array($item) && isset($validProductIds[(string) ($item['id'] ?? '')])) {
                $matchedProducts[] = [
                    'id' => (string) $item['id'],
                    'reason' => (string) ($item['reason'] ?? 'Matches your request'),
                ];
            }
        }

        $matchedStores = [];
        foreach (array_slice($raw['stores'] ?? [], 0, 3) as $item) {
            if (is_array($item) && isset($validStoreIds[(string) ($item['id'] ?? '')])) {
                $matchedStores[] = [
                    'id' => (string) $item['id'],
                    'reason' => (string) ($item['reason'] ?? 'Matches your request'),
                ];
            }
        }

        $suggestionType = ($matchedProducts !== [] && $matchedStores !== [])
            ? 'both'
            : ($matchedProducts !== [] ? 'product' : ($matchedStores !== [] ? 'store' : 'none'));

        return [
            'reply' => trim((string) ($raw['reply'] ?? '')),
            'suggestionType' => $suggestionType,
            'products' => $matchedProducts,
            'stores' => $matchedStores,
            'engine' => $engine,
        ];
    }

    private function simpleMatch(string $message, array $stores, array $products): array
    {
        $text = strtolower($message);
        preg_match_all('/[a-z0-9]+/', $text, $wordMatches);
        $words = array_values(array_filter($wordMatches[0] ?? [], static fn ($w) => strlen($w) > 2));
        $maxPrice = preg_match('/(?:under|below|max|less than)\s*(\d+)/', $text, $priceMatch) === 1
            ? (float) $priceMatch[1]
            : null;

        $wantsStore = str_contains($text, 'store') || str_contains($text, 'shop') || str_contains($text, 'seller') || str_contains($text, 'where');
        $wantsProduct = $maxPrice !== null || str_contains($text, 'product') || str_contains($text, 'buy') || str_contains($text, 'item') || str_contains($text, 'gift') || str_contains($text, 'price') || str_contains($text, 'under') || str_contains($text, 'cheap');

        $matchedStores = [];
        foreach ($stores as $store) {
            $haystack = strtolower(($store['name'] ?? '').' '.($store['city'] ?? '').' '.($store['category'] ?? '').' '.($store['description'] ?? ''));
            $hits = 0;
            foreach ($words as $w) {
                if (str_contains($haystack, $w)) {
                    $hits++;
                }
            }
            if ($hits > 0) {
                $matchedStores[] = ['hits' => $hits, 'item' => ['id' => (string) $store['id'], 'reason' => (string) ($store['city'] ?? '')]];
            }
        }
        usort($matchedStores, static fn ($a, $b) => $b['hits'] <=> $a['hits']);

        $matchedProducts = [];
        foreach ($products as $product) {
            $price = (float) ($product['price'] ?? 0);
            if ($maxPrice !== null && $price > $maxPrice) {
                continue;
            }
            $haystack = strtolower(($product['name'] ?? '').' '.($product['category'] ?? '').' '.($product['label'] ?? '').' '.($product['description'] ?? ''));
            $hits = 0;
            foreach ($words as $w) {
                if (str_contains($haystack, $w)) {
                    $hits++;
                }
            }
            if ($hits > 0 || $maxPrice !== null) {
                $reason = $maxPrice !== null ? sprintf('Within budget (%g Mad)', $price) : sprintf('%g Mad', $price);
                $matchedProducts[] = ['hits' => $hits, 'item' => ['id' => (string) $product['id'], 'reason' => $reason]];
            }
        }
        usort($matchedProducts, static fn ($a, $b) => $b['hits'] <=> $a['hits']);

        $pickedStores = ($wantsStore || ! $wantsProduct)
            ? array_column(array_slice($matchedStores, 0, 3), 'item')
            : [];
        $pickedProducts = ($wantsProduct || ! $wantsStore)
            ? array_column(array_slice($matchedProducts, 0, 4), 'item')
            : [];

        if ($pickedProducts !== [] && $pickedStores !== []) {
            $reply = 'Here are some products and stores matching your request:';
            $kind = 'both';
        } elseif ($pickedProducts !== []) {
            $reply = 'Here are some products you should check out:';
            $kind = 'product';
        } elseif ($pickedStores !== []) {
            $reply = 'Here are some stores worth exploring:';
            $kind = 'store';
        } else {
            $reply = "I couldn't find matching items yet. Try asking by category, city, or budget.";
            $kind = 'none';
        }

        return [
            'reply' => $reply,
            'suggestionType' => $kind,
            'products' => $pickedProducts,
            'stores' => $pickedStores,
            'engine' => 'keyword',
        ];
    }

    private function attachDetails(array $result, array $stores, array $products): array
    {
        $storeMap = array_column($stores, null, 'id');
        $productMap = array_column($products, null, 'id');

        $result['stores'] = collect($result['stores'] ?? [])
            ->map(static function ($item) use ($storeMap) {
                $id = (string) ($item['id'] ?? '');
                $store = $storeMap[$id] ?? null;
                if (! $store) {
                    return null;
                }

                return [
                    'id' => $id,
                    'name' => $store['name'],
                    'category' => $store['category'],
                    'city' => $store['city'],
                    'logo' => $store['logo'],
                    'reason' => $item['reason'] ?? '',
                ];
            })
            ->filter()
            ->values()
            ->all();

        $result['products'] = collect($result['products'] ?? [])
            ->map(static function ($item) use ($productMap, $storeMap) {
                $id = (string) ($item['id'] ?? '');
                $product = $productMap[$id] ?? null;
                if (! $product) {
                    return null;
                }

                return [
                    'id' => $id,
                    'name' => $product['name'],
                    'price' => $product['price'],
                    'oldPrice' => $product['oldPrice'],
                    'image' => $product['image'],
                    'stock' => $product['stock'],
                    'storeName' => $storeMap[$product['storeId']]['name'] ?? '',
                    'reason' => $item['reason'] ?? '',
                ];
            })
            ->filter()
            ->values()
            ->all();

        return $result;
    }
}
