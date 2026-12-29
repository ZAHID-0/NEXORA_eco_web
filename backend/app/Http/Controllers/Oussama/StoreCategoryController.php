<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Manal\Category;
use App\Models\Manal\Store;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StoreCategoryController extends Controller
{
    public function index(Request $request, $store)
    {
        $selectedStore = Store::find($store);

        if (! $selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        $isOwner = DB::table('store_owners')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->where('user_id', $request->user()->id)
            ->exists();

        if (! $isOwner) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $categories = $selectedStore->categories()
            ->orderBy('name')
            ->get(['categories.Id_categories', 'name', 'slug', 'category_type']);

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

        $isOwner = DB::table('store_owners')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->where('user_id', $request->user()->id)
            ->exists();

        if (!$isOwner) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $inserted = DB::table('store_categories')->insertOrIgnore([
            'Id_stores' => $selectedStore->Id_stores,
            'Id_categories' => $selectedCategory->Id_categories,
            'created_at' => now(),
        ]);

        return response()->json([
            'successMsg' => $inserted
                ? 'Category added to store successfully'
                : 'Category is already assigned to this store',
        ], $inserted ? 201 : 200);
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

        $isOwner = DB::table('store_owners')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->where('user_id', $request->user()->id)
            ->exists();

        if (!$isOwner) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        DB::table('store_categories')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->where('Id_categories', $selectedCategory->Id_categories)
            ->delete();

        return response()->json([
            'successMsg' => 'Category removed from store successfully',
        ]);
    }
}