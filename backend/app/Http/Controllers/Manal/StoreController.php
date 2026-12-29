<?php

namespace App\Http\Controllers\Manal;

use App\Http\Controllers\Controller;
use App\Models\Manal\Category;
use App\Models\Manal\Store;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StoreController extends Controller
{
    public function owned(Request $request)
    {
        return response()->json([
            'listOfStores' => Store::whereHas('seller', fn ($query) => $query->where('user_id', $request->user()->id))
                ->with(['seller.user:id,name,avatar_url', 'category'])
                ->withCount('shoppersWhoFollow')
                ->orderBy('Id_stores')
                ->get(),
        ]);
    }

    public function index()
    {
        return response()->json([
            'listOfStores' => Store::with(['seller.user:id,name,avatar_url', 'category'])
                ->withCount('shoppersWhoFollow')
                ->get(),
        ]);
    }

    public function show($id)
    {
        $selectedStore = Store::with(['seller.user:id,name,avatar_url', 'category'])
            ->withCount('shoppersWhoFollow')
            ->find($id);

        if (!$selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        return response()->json(['selectedStore' => $selectedStore]);
    }

    public function store(Request $request)
    {
        if (! $request->user()->seller) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }
        if (Store::where('seller_id', $request->user()->seller->id)->exists()) {
            return response()->json(['errorMsg' => 'A seller can own only one store.'], 409);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:stores,slug',
            'city' => 'required|string|max:255',
            'category_id' => 'required|integer|exists:categories,Id_categories',
            'description' => 'nullable|string',
            'logo_url' => 'nullable|string',
            'banner_url' => 'nullable|string',
            'theme_color' => 'nullable|string|max:50',
            'shipping_policy' => 'nullable|string',
            'return_policy' => 'nullable|string',
            'contact_email' => 'nullable|email|max:255',
            'contact_phone' => 'nullable|string|max:30',
            'free_shipping_threshold' => 'nullable|numeric|min:0',
        ]);

        $category = Category::findOrFail($validated['category_id']);
        if (! in_array($category->category_type, ['store', 'both'], true)) {
            return response()->json(['errorMsg' => 'Select a category available for stores.'], 422);
        }

        $validated['Id_categories'] = $validated['category_id'];
        unset($validated['category_id']);
        $validated['seller_id'] = $request->user()->seller->id;
        $store = Store::create($validated);

        if ($request->user()) {
            DB::table('store_owners')->updateOrInsert(
                ['Id_stores' => $store->Id_stores, 'user_id' => $request->user()->id],
                ['created_at' => now()]
            );
        }

        return response()->json([
            'successMsg' => 'Store created successfully',
            'store' => $store->load(['seller.user:id,name,avatar_url', 'category'])
                ->loadCount('shoppersWhoFollow'),
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $store = Store::find($id);

        if (!$store) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        if (! $store->isOwnedBy((int) $request->user()->id)) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:stores,slug,' . $id . ',Id_stores',
            'city' => 'required|string|max:255',
            'category_id' => 'required|integer|exists:categories,Id_categories',
            'description' => 'nullable|string',
            'logo_url' => 'nullable|string',
            'banner_url' => 'nullable|string',
            'theme_color' => 'nullable|string|max:50',
            'shipping_policy' => 'nullable|string',
            'return_policy' => 'nullable|string',
            'contact_email' => 'nullable|email|max:255',
            'contact_phone' => 'nullable|string|max:30',
            'free_shipping_threshold' => 'nullable|numeric|min:0',
        ]);

        if (array_key_exists('category_id', $validated)) {
            $category = Category::findOrFail($validated['category_id']);
            if (! in_array($category->category_type, ['store', 'both'], true)) {
                return response()->json(['errorMsg' => 'Select a category available for stores.'], 422);
            }

            $validated['Id_categories'] = $validated['category_id'];
            unset($validated['category_id']);
        }

        $store->fill($validated);
        $store->save();
        return response()->json([
            'successMsg' => 'Store updated successfully',
            'store' => $store->load(['seller.user:id,name,avatar_url', 'category'])
                ->loadCount('shoppersWhoFollow'),
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $store = Store::find($id);

        if (!$store) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        if (! $store->isOwnedBy((int) $request->user()->id)) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        if ($store->orders()->exists() || $store->products()->exists()) {
            return response()->json([
                'errorMsg' => 'A store with products or order history cannot be deleted.',
            ], 409);
        }

        $store->delete();
        return response()->json(['successMsg' => 'Store deleted successfully']);
    }
}
