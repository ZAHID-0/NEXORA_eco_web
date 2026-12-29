<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Manal\Category;
use App\Models\Manal\Store;
use App\Models\Oussama\Product;
use App\Models\Oussama\ProductVariant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $products = $this->visibleProducts($request)
            ->with(['variants', 'category', 'store'])
            ->latest()
            ->get();

        return response()->json(['listOfProducts' => $products]);
    }

    public function indexByStore(Request $request, $store)
    {
        $selectedStore = Store::find($store);

        if (!$selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        $products = $this->visibleProducts($request)
            ->with(['variants', 'category', 'store'])
            ->where('Id_stores', $selectedStore->Id_stores)
            ->latest()
            ->get();

        return response()->json(['listOfProducts' => $products]);
    }

    public function show(Request $request, $product)
    {
        $selectedProduct = $this->visibleProducts($request)
            ->with(['variants', 'category', 'store'])
            ->find($product);

        if (!$selectedProduct) {
            return response()->json(['errorMsg' => 'Product not found'], 404);
        }

        return response()->json(['selectedProduct' => $selectedProduct]);
    }

    public function store(Request $request, $store)
    {
        $selectedStore = Store::find($store);

        if (!$selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        $isOwner = DB::table('store_owners')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->where('user_id', $request->user()->id)
            ->exists();
        if (! $isOwner) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'price' => 'required|numeric|gt:0',
            'oldPrice' => 'nullable|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'label' => 'nullable|string|max:255',
            'status' => 'nullable|in:active,draft',
            'colors' => 'required|array|min:1',
            'colors.*' => 'required|string|max:100',
            'image' => 'nullable|string',
        ]);

        $price = $validated['price'];
        $oldPrice = $validated['oldPrice'] ?? null;
        $colors = $this->normalizeColors($validated['colors']);

        if ($oldPrice !== null && $oldPrice <= $price) {
            return response()->json([
                'errorMsg' => 'Compare-at price should be higher than the selling price.',
            ], 422);
        }

        $categoryId = null;
        if (! empty($validated['category'])) {
            $category = Category::where('name', $validated['category'])->first();
            if (! $category) {
                throw ValidationException::withMessages([
                    'category' => ['Select an existing product category.'],
                ]);
            }
            $categoryId = $category->Id_categories;
        }

        $item = DB::transaction(function () use ($selectedStore, $validated, $categoryId, $colors, $price, $oldPrice) {
            $item = Product::create([
                'Id_stores' => $selectedStore->Id_stores,
                'Id_categories' => $categoryId,
                'name' => trim($validated['name']),
                'description' => $validated['description'] ?? null,
                'price' => $price,
                'old_price' => $oldPrice,
                'stock' => $validated['stock'],
                'label' => $validated['label'] ?? null,
                'status' => $validated['status'] ?? 'active',
                'image_url' => $validated['image'] ?? null,
            ]);

            foreach ($colors as $color) {
                $item->variants()->create([
                    'option_name' => 'color',
                    'option_value' => $color,
                    'stock' => (int) $item->stock,
                ]);
            }

            return $item->load(['variants', 'category']);
        });

        return response()->json([
            'successMsg' => 'Product created successfully',
            'product' => $item,
        ], 201);
    }

    public function update(Request $request, $store, $product)
    {
        $selectedStore = Store::find($store);

        if (!$selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        $isOwner = DB::table('store_owners')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->where('user_id', $request->user()->id)
            ->exists();
        if (! $isOwner) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $item = Product::where('id', $product)
            ->where('Id_stores', $selectedStore->Id_stores)
            ->first();

        if (!$item) {
            return response()->json(['errorMsg' => 'Product not found'], 404);
        }

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'category' => 'sometimes|nullable|string|max:255',
            'description' => 'sometimes|nullable|string',
            'price' => 'sometimes|required|numeric|gt:0',
            'oldPrice' => 'sometimes|nullable|numeric|min:0',
            'stock' => 'sometimes|required|integer|min:0',
            'label' => 'sometimes|nullable|string|max:255',
            'status' => 'sometimes|required|in:active,draft',
            'colors' => 'sometimes|required|array|min:1',
            'colors.*' => 'required|string|max:100',
            'image' => 'sometimes|nullable|string',
        ]);

        $colors = array_key_exists('colors', $validated)
            ? $this->normalizeColors($validated['colors'])
            : null;
        $categoryId = null;

        if (array_key_exists('category', $validated)) {
            if (! empty($validated['category'])) {
                $category = Category::where('name', $validated['category'])->first();
                if (! $category) {
                    throw ValidationException::withMessages([
                        'category' => ['Select an existing product category.'],
                    ]);
                }
                $categoryId = $category->Id_categories;
            }
        }

        $result = DB::transaction(function () use ($selectedStore, $product, $validated, $colors, $categoryId) {
            $item = Product::where('id', $product)
                ->where('Id_stores', $selectedStore->Id_stores)
                ->lockForUpdate()
                ->first();

            if (! $item) {
                return response()->json(['errorMsg' => 'Product not found'], 404);
            }

            $variants = $item->variants()->lockForUpdate()->get();
            $removedVariants = $colors === null
                ? collect()
                : $variants->filter(static fn (ProductVariant $variant) =>
                    $variant->option_name === 'color'
                    && ! in_array(strtolower($variant->option_value), array_map('strtolower', $colors), true)
                );

            foreach ($removedVariants as $variant) {
                if ($variant->bagItems()->exists() || $variant->orderItems()->exists()) {
                    return response()->json([
                        'errorMsg' => 'A product option saved in a bag or order cannot be removed.',
                    ], 409);
                }
            }

            $newPrice = $validated['price'] ?? $item->price;
            $newOldPrice = array_key_exists('oldPrice', $validated) ? $validated['oldPrice'] : $item->old_price;
            if ($newOldPrice !== null && $newOldPrice <= $newPrice) {
                return response()->json([
                    'errorMsg' => 'Compare-at price should be higher than the selling price.',
                ], 422);
            }

            if (array_key_exists('category', $validated)) {
                $item->Id_categories = $categoryId;
            }
            $item->fill([
                'name' => isset($validated['name']) ? trim($validated['name']) : $item->name,
                'description' => array_key_exists('description', $validated) ? $validated['description'] : $item->description,
                'price' => $newPrice,
                'old_price' => $newOldPrice,
                'stock' => $validated['stock'] ?? $item->stock,
                'label' => array_key_exists('label', $validated) ? $validated['label'] : $item->label,
                'status' => $validated['status'] ?? $item->status,
                'image_url' => array_key_exists('image', $validated) ? $validated['image'] : $item->image_url,
            ]);
            $item->save();

            if ($colors !== null || array_key_exists('stock', $validated)) {
                $colorsToKeep = $colors ?? $variants
                    ->where('option_name', 'color')
                    ->pluck('option_value')
                    ->all();
                $existingByColor = $variants
                    ->where('option_name', 'color')
                    ->keyBy(static fn (ProductVariant $variant) => strtolower($variant->option_value));
                $stock = (int) ($validated['stock'] ?? $item->stock);

                foreach ($colorsToKeep as $color) {
                    $key = strtolower($color);
                    $variant = $existingByColor->get($key);
                    if ($variant) {
                        if (array_key_exists('stock', $validated)) {
                            $variant->stock = $stock;
                            $variant->save();
                        }
                        continue;
                    }

                    $item->variants()->create([
                        'option_name' => 'color',
                        'option_value' => $color,
                        'stock' => $stock,
                    ]);
                }

                foreach ($removedVariants as $variant) {
                    $variant->delete();
                }
            }

            return $item->load(['variants', 'category']);
        });

        if ($result instanceof \Illuminate\Http\JsonResponse) {
            return $result;
        }

        return response()->json([
            'successMsg' => 'Product updated successfully',
            'product' => $result,
        ]);
    }

    public function destroy(Request $request, $store, $product)
    {
        $selectedStore = Store::find($store);

        if (!$selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        $isOwner = DB::table('store_owners')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->where('user_id', $request->user()->id)
            ->exists();
        if (! $isOwner) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $item = Product::where('id', $product)
            ->where('Id_stores', $selectedStore->Id_stores)
            ->first();

        if (!$item) {
            return response()->json(['errorMsg' => 'Product not found'], 404);
        }

        $hasSavedBagItems = ProductVariant::where('product_id', $item->id)
            ->whereHas('bagItems')
            ->exists();
        $hasOrderHistory = ProductVariant::where('product_id', $item->id)
            ->whereHas('orderItems')
            ->exists();

        if ($hasSavedBagItems || $hasOrderHistory) {
            return response()->json([
                'errorMsg' => 'Products with saved bag items or order history cannot be deleted.',
            ], 409);
        }

        $item->delete();

        return response()->json([
            'successMsg' => 'Product deleted successfully',
        ]);
    }

    public function updateVariantStock(Request $request, $variant)
    {
        $selectedVariant = ProductVariant::with('product.store')->find($variant);
        if (! $selectedVariant) {
            return response()->json(['errorMsg' => 'Product variant not found'], 404);
        }

        $isOwner = DB::table('store_owners')
            ->where('Id_stores', $selectedVariant->product->Id_stores)
            ->where('user_id', $request->user()->id)
            ->exists();
        if (! $isOwner) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'stock' => ['required', 'integer', 'min:0'],
        ]);
        $selectedVariant->stock = $validated['stock'];
        $selectedVariant->save();

        return response()->json([
            'successMsg' => 'Variant stock updated successfully',
            'variant' => $selectedVariant,
        ]);
    }

    private function visibleProducts(Request $request)
    {
        $ownedStoreIds = $request->user()
            ? DB::table('store_owners')->where('user_id', $request->user()->id)->pluck('Id_stores')
            : collect();

        return Product::query()->where(function ($query) use ($ownedStoreIds) {
            $query->where('status', 'active');
            if ($ownedStoreIds->isNotEmpty()) {
                $query->orWhereIn('Id_stores', $ownedStoreIds);
            }
        });
    }

    private function normalizeColors(array $colors): array
    {
        $normalized = [];
        $seen = [];

        foreach ($colors as $color) {
            $value = trim($color);
            $key = strtolower($value);

            if ($value === '' || isset($seen[$key])) {
                throw ValidationException::withMessages([
                    'colors' => ['Product options must be non-empty and unique.'],
                ]);
            }

            $seen[$key] = true;
            $normalized[] = $value;
        }

        return $normalized;
    }
}
