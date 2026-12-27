<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Manal\Category;
use App\Models\Manal\Store;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StoreCategoryController extends Controller
{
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

        $exists = DB::table('store_categories')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->where('Id_categories', $selectedCategory->Id_categories)
            ->exists();

        if ($exists) {
            return response()->json([
                'successMsg' => 'Category is already assigned to this store',
            ], 200);
        }

        DB::table('store_categories')->insert([
            'Id_stores' => $selectedStore->Id_stores,
            'Id_categories' => $selectedCategory->Id_categories,
            'created_at' => now(),
        ]);

        return response()->json([
            'successMsg' => 'Category added to store successfully',
        ], 201);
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