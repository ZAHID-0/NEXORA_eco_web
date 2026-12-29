<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Manal\Category;
use App\Models\Manal\Store;
use Illuminate\Http\Request;

class StoreCategoryController extends Controller
{
    public function index(Request $request, $store)
    {
        $selectedStore = Store::find($store);

        if (! $selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        if (! $selectedStore->isOwnedBy((int) $request->user()->id)) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $categories = $selectedStore->category
            ? collect([$selectedStore->category->only(['Id_categories', 'name', 'slug', 'category_type'])])
            : collect();

        return response()->json(['categories' => $categories]);
    }

    public function store(Request $request, $store, $category)
    {
        $selectedStore = Store::find($store);

        if (!$selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        $selectedCategory = Category::find($category);

        if (!$selectedCategory) {
            return response()->json(['errorMsg' => 'Category not found'], 404);
        }

        if (! $selectedStore->isOwnedBy((int) $request->user()->id)) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        if (! in_array($selectedCategory->category_type, ['store', 'both'], true)) {
            return response()->json(['errorMsg' => 'This category cannot be assigned to a store.'], 422);
        }

        $changed = $selectedStore->Id_categories !== $selectedCategory->Id_categories;
        $selectedStore->Id_categories = $selectedCategory->Id_categories;
        $selectedStore->save();

        return response()->json([
            'successMsg' => $changed
                ? 'Store category updated successfully'
                : 'This category is already assigned to the store',
        ]);
    }

    public function destroy(Request $request, $store, $category)
    {
        $selectedStore = Store::find($store);

        if (!$selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        $selectedCategory = Category::find($category);

        if (!$selectedCategory) {
            return response()->json(['errorMsg' => 'Category not found'], 404);
        }

        if (! $selectedStore->isOwnedBy((int) $request->user()->id)) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        if ((int) $selectedStore->Id_categories === (int) $selectedCategory->Id_categories) {
            return response()->json([
                'errorMsg' => 'A store must have one category. Assign a replacement category instead.',
            ], 409);
        }

        return response()->json(['errorMsg' => 'This category is not assigned to the store.'], 404);
    }
}