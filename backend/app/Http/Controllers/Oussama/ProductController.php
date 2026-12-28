<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Manal\Category;
use App\Models\Manal\Store;
use App\Models\Oussama\Product;
use App\Models\Oussama\ProductVariant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    public function index()
    {
        $products = Product::with(['variants', 'category', 'store'])
            ->latest()
            ->get();

        return response()->json(['listOfProducts' => $products]);
    }

    public function indexByStore($store)
    {
        $selectedStore = Store::find($store);

        if (!$selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        $products = Product::with(['variants', 'category', 'store'])
            ->where('Id_stores', $selectedStore->Id_stores)
            ->latest()
            ->get();

        return response()->json(['listOfProducts' => $products]);
    }

    public function show($product)
    {
        $selectedProduct = Product::with(['variants', 'category', 'store'])->find($product);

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
            'colors' => 'nullable|array',
            'colors.*' => 'string|max:100',
            'image' => 'nullable|string',
        ]);

        $price = $validated['price'];
        $oldPrice = $validated['oldPrice'] ?? null;

        if ($oldPrice !== null && $oldPrice <= $price) {
            return response()->json([
                'errorMsg' => 'Compare-at price should be higher than the selling price.',
            ], 422);
        }

        $categoryId = null;
        if (! empty($validated['category'])) {
            $category = Category::where('name', $validated['category'])->first();
            if ($category) {
                $categoryId = $category->Id_categories;
            }
        }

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

        $colors = $validated['colors'] ?? [];
        if (is_array($colors)) {
            foreach ($colors as $color) {
                $trimmedColor = trim($color);
                if ($trimmedColor !== '') {
                    ProductVariant::create([
                        'product_id' => $item->id,
                        'option_name' => 'color',
                        'option_value' => $trimmedColor,
                        'stock' => (int) $item->stock,
                    ]);
                }
            }
        }

        $item->load(['variants', 'category']);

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
            'colors' => 'sometimes|nullable|array',
            'colors.*' => 'string|max:100',
            'image' => 'sometimes|nullable|string',
        ]);

        $newPrice = array_key_exists('price', $validated) ? $validated['price'] : $item->price;
        $newOldPrice = array_key_exists('oldPrice', $validated) ? $validated['oldPrice'] : $item->old_price;

        if ($newOldPrice !== null && $newOldPrice <= $newPrice) {
            return response()->json([
                'errorMsg' => 'Compare-at price should be higher than the selling price.',
            ], 422);
        }

        if (array_key_exists('category', $validated)) {
            $categoryId = null;
            if (! empty($validated['category'])) {
                $category = Category::where('name', $validated['category'])->first();
                if ($category) {
                    $categoryId = $category->Id_categories;
                }
            }
            $item->Id_categories = $categoryId;
        }
        $item->fill([
            'name' => isset($validated['name']) ? trim($validated['name']) : $item->name,
            'description' => array_key_exists('description', $validated) ? $validated['description'] : $item->description,
            'price' => array_key_exists('price', $validated) ? $validated['price'] : $item->price,
            'old_price' => array_key_exists('oldPrice', $validated) ? $validated['oldPrice'] : $item->old_price,
            'stock' => array_key_exists('stock', $validated) ? $validated['stock'] : $item->stock,
            'label' => array_key_exists('label', $validated) ? $validated['label'] : $item->label,
            'status' => array_key_exists('status', $validated) ? $validated['status'] : $item->status,
            'image_url' => array_key_exists('image', $validated) ? $validated['image'] : $item->image_url,
        ]);

        $item->save();

        if (array_key_exists('colors', $validated)) {
            ProductVariant::where('product_id', $item->id)->delete();
            $colors = $validated['colors'] ?? [];
            if (is_array($colors)) {
                foreach ($colors as $color) {
                    $trimmedColor = trim($color);
                    if ($trimmedColor !== '') {
                        ProductVariant::create([
                            'product_id' => $item->id,
                            'option_name' => 'color',
                            'option_value' => $trimmedColor,
                            'stock' => (int) $item->stock,
                        ]);
                    }
                }
            }
        }

        $item->load(['variants', 'category']);

        return response()->json([
            'successMsg' => 'Product updated successfully',
            'product' => $item,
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
}
