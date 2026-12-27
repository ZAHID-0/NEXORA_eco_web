<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Manal\Category;
use App\Models\Manal\Store;
use App\Models\Oussama\Product;
use App\Models\Oussama\ProductVariant;
use Illuminate\Http\Request;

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

        $request->validate([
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

        $price = $request->input('price');
        $oldPrice = $request->input('oldPrice');

        if ($oldPrice !== null && $oldPrice <= $price) {
            return response()->json([
                'errorMsg' => 'Compare-at price should be higher than the selling price.',
            ], 422);
        }

        $categoryId = null;
        if ($request->filled('category')) {
            $category = Category::where('name', $request->input('category'))->first();
            if ($category) {
                $categoryId = $category->Id_categories;
            }
        }

        $item = new Product;
        $item->Id_stores = $selectedStore->Id_stores;
        $item->Id_categories = $categoryId;
        $item->name = trim($request->input('name'));
        $item->description = $request->input('description');
        $item->price = $price;
        $item->old_price = $oldPrice;
        $item->stock = $request->input('stock');
        $item->label = $request->input('label');
        $item->status = $request->input('status', 'active');
        $item->image_url = $request->input('image');
        $item->save();

        $colors = $request->input('colors', []);
        if (is_array($colors)) {
            foreach ($colors as $color) {
                $trimmedColor = trim($color);
                if ($trimmedColor !== '') {
                    $variant = new ProductVariant;
                    $variant->product_id = $item->id;
                    $variant->option_name = 'color';
                    $variant->option_value = $trimmedColor;
                    $variant->save();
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

        $item = Product::where('id', $product)
            ->where('Id_stores', $selectedStore->Id_stores)
            ->first();

        if (!$item) {
            return response()->json(['errorMsg' => 'Product not found'], 404);
        }

        $request->validate([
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

        $newPrice = $request->has('price') ? $request->input('price') : $item->price;
        $newOldPrice = $request->has('oldPrice') ? $request->input('oldPrice') : $item->old_price;

        if ($newOldPrice !== null && $newOldPrice <= $newPrice) {
            return response()->json([
                'errorMsg' => 'Compare-at price should be higher than the selling price.',
            ], 422);
        }

        if ($request->has('name')) {
            $item->name = trim($request->input('name'));
        }
        if ($request->has('category')) {
            $categoryId = null;
            if ($request->filled('category')) {
                $category = Category::where('name', $request->input('category'))->first();
                if ($category) {
                    $categoryId = $category->Id_categories;
                }
            }
            $item->Id_categories = $categoryId;
        }
        if ($request->has('description')) {
            $item->description = $request->input('description');
        }
        if ($request->has('price')) {
            $item->price = $request->input('price');
        }
        if ($request->has('oldPrice')) {
            $item->old_price = $request->input('oldPrice');
        }
        if ($request->has('stock')) {
            $item->stock = $request->input('stock');
        }
        if ($request->has('label')) {
            $item->label = $request->input('label');
        }
        if ($request->has('status')) {
            $item->status = $request->input('status');
        }
        if ($request->has('image')) {
            $item->image_url = $request->input('image');
        }

        $item->save();

        if ($request->has('colors')) {
            ProductVariant::where('product_id', $item->id)->delete();
            $colors = $request->input('colors', []);
            if (is_array($colors)) {
                foreach ($colors as $color) {
                    $trimmedColor = trim($color);
                    if ($trimmedColor !== '') {
                        $variant = new ProductVariant;
                        $variant->product_id = $item->id;
                        $variant->option_name = 'color';
                        $variant->option_value = $trimmedColor;
                        $variant->save();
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

    public function destroy($store, $product)
    {
        $selectedStore = Store::find($store);

        if (!$selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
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
}
