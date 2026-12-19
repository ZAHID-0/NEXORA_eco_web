<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Manal\Category;
use App\Models\Manal\Store;
use App\Models\Oussama\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ProductController extends Controller
{
    public function store(Request $request, Store $store): JsonResponse
    {
        $this->authorizeStoreMember($request, $store);

        $validated = validator($this->normalizeInput($request), [
            'category_id' => ['required_without:category', 'integer', 'exists:categories,id'],
            'category' => ['required_without:category_id', 'string', 'max:255'],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'price' => ['required', 'numeric', 'gt:0'],
            'old_price' => ['nullable', 'numeric', 'gt:price'],
            'image_url' => ['nullable', 'string'],
            'label' => ['nullable', 'string', 'max:100'],
            'status' => ['sometimes', 'in:active,draft'],
            'stock' => ['sometimes', 'integer', 'min:0'],
            'colors' => ['sometimes', 'array'],
            'colors.*' => ['string', 'max:100'],
        ])->validate();

        $categoryId = $this->resolveCategoryId($validated);

        $product = DB::transaction(function () use ($store, $validated, $categoryId) {
            $product = Product::create([
                'store_id' => $store->id,
                'category_id' => $categoryId,
                'name' => $validated['name'],
                'description' => $validated['description'] ?? null,
                'price' => $validated['price'],
                'old_price' => $validated['old_price'] ?? null,
                'image_url' => $validated['image_url'] ?? null,
                'label' => $validated['label'] ?? null,
                'status' => $validated['status'] ?? 'active',
            ]);

            $colors = isset($validated['colors']) ? $this->uniqueColors($validated['colors']) : [];
            $stock = $validated['stock'] ?? 0;

            if (count($colors) > 0) {
                foreach ($colors as $color) {
                    $product->variants()->create([
                        'option_name' => 'Color',
                        'option_value' => $color,
                        'stock' => $stock,
                    ]);
                }
            } else {
                $product->variants()->create([
                    'option_name' => '',
                    'option_value' => '',
                    'stock' => $stock,
                ]);
            }

            return $product->load('variants');
        });

        return response()->json($product, 201);
    }

    public function update(Request $request, Store $store, Product $product): JsonResponse
    {
        $this->authorizeStoreMember($request, $store);

        if ((int) $product->store_id !== (int) $store->id) {
            abort(404);
        }

        $validated = validator($this->normalizeInput($request), [
            'category_id' => ['sometimes', 'integer', 'exists:categories,id'],
            'category' => ['sometimes', 'string', 'max:255'],
            'name' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'price' => ['sometimes', 'numeric', 'gt:0'],
            'old_price' => ['nullable', 'numeric'],
            'image_url' => ['nullable', 'string'],
            'label' => ['nullable', 'string', 'max:100'],
            'status' => ['sometimes', 'in:active,draft'],
            'stock' => ['sometimes', 'integer', 'min:0'],
            'colors' => ['sometimes', 'array'],
            'colors.*' => ['string', 'max:100'],
        ])->validate();

        $effectivePrice = $validated['price'] ?? $product->price;
        if (array_key_exists('old_price', $validated) && $validated['old_price'] !== null && (float) $validated['old_price'] <= (float) $effectivePrice) {
            throw ValidationException::withMessages([
                'old_price' => ['Compare-at price must be greater than selling price.'],
            ]);
        }

        $productData = collect($validated)->except(['stock', 'colors', 'category'])->all();
        if (isset($validated['category_id']) || isset($validated['category'])) {
            $productData['category_id'] = $this->resolveCategoryId($validated);
        }

        $hasColors = $request->exists('colors');
        $hasStock = $request->exists('stock');

        DB::transaction(function () use ($product, $productData, $validated, $hasColors, $hasStock) {
            if (count($productData) > 0) {
                $product->update($productData);
            }

            if (!$hasColors && !$hasStock) {
                return;
            }

            if (!$hasColors && $hasStock) {
                $product->variants()->update(['stock' => $validated['stock']]);
                return;
            }

            $colors = $this->uniqueColors($validated['colors'] ?? []);

            if (count($colors) === 0) {
                $defaultVariant = $product->variants()
                    ->where('option_name', '')
                    ->where('option_value', '')
                    ->first();

                $defaultStock = $hasStock ? $validated['stock'] : ($defaultVariant ? $defaultVariant->stock : 0);

                $product->variants()
                    ->where(fn ($q) => $q->where('option_name', '!=', '')->orWhere('option_value', '!=', ''))
                    ->delete();

                $product->variants()->updateOrCreate(
                    ['option_name' => '', 'option_value' => ''],
                    ['stock' => $defaultStock]
                );

                return;
            }

            $existingColorVariants = $product->variants()
                ->where('option_name', 'Color')
                ->get()
                ->keyBy('option_value');

            $product->variants()
                ->where(fn ($q) => $q->where('option_name', '!=', 'Color')->orWhereNotIn('option_value', $colors))
                ->delete();

            foreach ($colors as $color) {
                $existing = $existingColorVariants->get($color);
                $variantStock = $hasStock ? $validated['stock'] : ($existing ? $existing->stock : 0);

                $product->variants()->updateOrCreate(
                    ['option_name' => 'Color', 'option_value' => $color],
                    ['stock' => $variantStock]
                );
            }
        });

        return response()->json($product->fresh('variants'));
    }

    public function destroy(Request $request, Store $store, Product $product): JsonResponse
    {
        $this->authorizeStoreMember($request, $store);

        if ((int) $product->store_id !== (int) $store->id) {
            abort(404);
        }

        $product->delete();

        return response()->json(['message' => 'Product deleted.']);
    }

    private function normalizeInput(Request $request): array
    {
        $data = $request->all();

        if (!array_key_exists('old_price', $data) && array_key_exists('oldPrice', $data)) {
            $data['old_price'] = $data['oldPrice'];
        }
        if (!array_key_exists('image_url', $data) && array_key_exists('image', $data)) {
            $data['image_url'] = $data['image'];
        }

        return $data;
    }

    private function resolveCategoryId(array $validated): int
    {
        if (isset($validated['category_id'])) {
            return (int) $validated['category_id'];
        }

        $category = Category::where('name', $validated['category'])->first();
        if (!$category) {
            throw ValidationException::withMessages(['category' => ['The selected category does not exist.']]);
        }

        return (int) $category->id;
    }

    private function uniqueColors(array $colors): array
    {
        return array_values(array_unique(array_filter(array_map('trim', $colors), fn (string $c) => $c !== '')));
    }

    private function authorizeStoreMember(Request $request, Store $store): void
    {
        $userId = $request->user()?->id ?? abort(401);

        $isMember = DB::table('store_owners')
            ->where('store_id', $store->id)
            ->where('user_id', $userId)
            ->whereIn('role', ['owner', 'manager'])
            ->exists();

        if (!$isMember && (int) ($store->owner_id ?? 0) !== (int) $userId) {
            abort(403, 'You do not have permission to manage products for this store.');
        }
    }
}
