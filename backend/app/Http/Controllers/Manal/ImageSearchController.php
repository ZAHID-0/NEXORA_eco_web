<?php

namespace App\Http\Controllers\Manal;

use App\Http\Controllers\Controller;
use App\Models\Manal\Category;
use App\Models\Manal\ImageSearch;
use App\Models\Oussama\Product;
use App\Services\Manal\ImageSearchAiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Throwable;

class ImageSearchController extends Controller
{
    public function __construct(
        protected ImageSearchAiService $aiService,
    ) {}

    /**
     * Upload an image (or pass image_url), analyze it with AI, persist the search,
     * and return all matching products from the website catalog / database.
     */
    public function search(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'image' => 'nullable|file|image|mimes:jpeg,jpg,png,webp,gif|max:5120',
            'image_url' => 'nullable|url|max:2048',
            'query_text' => 'nullable|string|max:255',
            'catalog' => 'nullable|string',
        ]);

        if (! $request->hasFile('image') && empty($validated['image_url'])) {
            return response()->json([
                'errorMsg' => 'Please upload an image file or provide an image_url.',
            ], 422);
        }

        $user = $request->user('sanctum');
        $hintText = isset($validated['query_text']) ? trim($validated['query_text']) : null;
        $storedPath = null;
        $publicImageUrl = $validated['image_url'] ?? null;
        $imageName = null;

        // 1. Prepare image bytes for AI vision analysis
        try {
            if ($request->hasFile('image')) {
                $file = $request->file('image');
                $imageName = pathinfo((string) $file->getClientOriginalName(), PATHINFO_FILENAME) ?: null;
                $storedPath = $file->store('image-searches', 'public');
                $publicImageUrl = Storage::disk('public')->url($storedPath);

                $mimeType = $file->getMimeType() ?: 'image/jpeg';
                if ($mimeType === 'image/jpg') {
                    $mimeType = 'image/jpeg';
                }
                $base64Image = base64_encode((string) file_get_contents($file->getRealPath()));
            } else {
                $urlPath = (string) (parse_url((string) $validated['image_url'], PHP_URL_PATH) ?? '');
                $imageName = pathinfo($urlPath, PATHINFO_FILENAME) ?: null;
                $downloaded = $this->aiService->fetchImageFromUrl((string) $validated['image_url']);
                $base64Image = $downloaded['base64'];
                $mimeType = $downloaded['mime_type'];
            }
        } catch (RuntimeException $e) {
            return response()->json([
                'errorMsg' => $e->getMessage(),
            ], $e->getCode() >= 400 && $e->getCode() < 600 ? $e->getCode() : 422);
        }

        // 2. Load categories & products from the DB when available, otherwise use supplied catalog JSON
        $catalog = $this->resolveCatalog($validated['catalog'] ?? null);
        $categories = $this->resolveCategories($catalog);

        // 3. Create initial search record in serching_img_ai (when table exists)
        $search = null;
        if (Schema::hasTable('serching_img_ai')) {
            $search = ImageSearch::create([
                'image_url' => $publicImageUrl,
                'image_path' => $storedPath,
                'query_text' => $hintText,
                'status' => 'processing',
                'results_count' => 0,
                'Id_USER' => $user?->id,
            ]);
        }

        // 4. Analyze image with AI & match against website products
        try {
            $analysis = $this->aiService->analyzeImage(
                $base64Image,
                $mimeType,
                $categories,
                $catalog,
                $hintText,
                $imageName,
            );

            $matchedProducts = $this->aiService->matchProducts($catalog, $analysis, $hintText);
            $matchedIds = array_values(array_map(
                fn (array $product) => (string) ($product['id'] ?? $product['Id_products'] ?? $product['id_product'] ?? ''),
                $matchedProducts
            ));

            if ($search) {
                $search->update([
                    'query_text' => $analysis['query_text'] ?: $hintText,
                    'ai_description' => $analysis['description'],
                    'ai_category' => $analysis['category'],
                    'ai_keywords' => $analysis['keywords'],
                    'ai_colors' => $analysis['colors'],
                    'ai_provider' => $analysis['provider'],
                    'ai_response' => $analysis['raw'],
                    'status' => 'completed',
                    'results_count' => count($matchedProducts),
                    'matched_product_ids' => $matchedIds,
                    'error_message' => null,
                ]);
            }

            return response()->json([
                'successMsg' => 'AI image search completed successfully',
                'search' => $search,
                'image_url' => $publicImageUrl,
                'ai_analysis' => [
                    'query_text' => $analysis['query_text'],
                    'description' => $analysis['description'],
                    'category' => $analysis['category'],
                    'keywords' => $analysis['keywords'],
                    'colors' => $analysis['colors'],
                    'provider' => $analysis['provider'],
                    'model' => $analysis['model'],
                ],
                'results_count' => count($matchedProducts),
                'products' => $matchedProducts,
            ], 200);
        } catch (RuntimeException $e) {
            if ($search) {
                $search->update([
                    'status' => 'failed',
                    'error_message' => $e->getMessage(),
                ]);
            }

            $status = $e->getCode() >= 400 && $e->getCode() < 600 ? $e->getCode() : 502;

            return response()->json([
                'errorMsg' => $e->getMessage(),
                'search' => $search,
            ], $status);
        } catch (Throwable $e) {
            if ($search) {
                $search->update([
                    'status' => 'failed',
                    'error_message' => $e->getMessage(),
                ]);
            }

            return response()->json([
                'errorMsg' => 'Unexpected error during AI image search.',
                'details' => config('app.debug') ? $e->getMessage() : null,
                'search' => $search,
            ], 500);
        }
    }

    /**
     * List the authenticated user's past AI image searches.
     */
    public function history(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user) {
            return response()->json(['errorMsg' => 'Unauthenticated'], 401);
        }

        $searches = ImageSearch::where('Id_USER', $user->id)
            ->latest()
            ->limit(20)
            ->get();

        return response()->json([
            'searches' => $searches,
        ]);
    }

    /**
     * Delete one saved image search record belonging to the authenticated user.
     */
    public function destroy(Request $request, string $id): JsonResponse
    {
        $user = $request->user();

        if (! $user) {
            return response()->json(['errorMsg' => 'Unauthenticated'], 401);
        }

        $search = ImageSearch::where('id_serching', $id)
            ->where('Id_USER', $user->id)
            ->first();

        if (! $search) {
            return response()->json(['errorMsg' => 'Image search not found'], 404);
        }

        if ($search->image_path && Storage::disk('public')->exists($search->image_path)) {
            Storage::disk('public')->delete($search->image_path);
        }

        $search->delete();

        return response()->json([
            'successMsg' => 'Image search deleted successfully',
        ]);
    }

    /**
     * Load products from the database if the products table exists and has records;
     * otherwise decode the optional catalog JSON sent by the frontend.
     *
     * @return array<int, array<string, mixed>>
     */
    protected function resolveCatalog(?string $catalogJson): array
    {
        if (Schema::hasTable('products')) {
            $dbProducts = Product::query()->get();
            if ($dbProducts->isNotEmpty()) {
                return $dbProducts->map(fn ($product) => $product->toArray())->all();
            }
        }

        if (! $catalogJson) {
            return [];
        }

        $decoded = json_decode($catalogJson, true);

        return is_array($decoded) ? array_values($decoded) : [];
    }

    /**
     * Collect category names from the categories table and/or product catalog.
     *
     * @param  array<int, array<string, mixed>>  $catalog
     * @return array<int, string>
     */
    protected function resolveCategories(array $catalog): array
    {
        $categories = [];

        if (Schema::hasTable('categories')) {
            $categories = Category::query()->pluck('name')->filter()->values()->all();
        }

        foreach ($catalog as $product) {
            if (! empty($product['category']) && is_string($product['category'])) {
                $categories[] = trim($product['category']);
            }
        }

        return array_values(array_unique(array_filter($categories)));
    }
}
