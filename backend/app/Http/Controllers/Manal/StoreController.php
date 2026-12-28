<?php

namespace App\Http\Controllers\Manal;

use App\Http\Controllers\Controller;
use App\Models\Manal\Store;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StoreController extends Controller
{
    public function index()
    {
        return response()->json([
            'listOfStores' => Store::with('seller.user')->get(),
        ]);
    }

    public function show(Request $request)
    {
        $selectedStore = Store::with('seller.user')->find($request->id);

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

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:stores,slug',
            'city' => 'required|string|max:255',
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

        $validated['seller_id'] = $request->user()->seller->id;
        $store = Store::create($validated);

        if ($request->user()) {
            DB::table('store_owners')->updateOrInsert(
                ['Id_stores' => $store->Id_stores, 'user_id' => $request->user()->id],
                ['created_at' => now()]
            );
        }

        return response()->json(['successMsg' => 'Store created successfully', 'store' => $store->load('seller.user')], 201);
    }

    public function update(Request $request, $id)
    {
        $store = Store::find($id);

        if (!$store) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        $isOwner = DB::table('store_owners')
            ->where('Id_stores', $store->Id_stores)
            ->where('user_id', $request->user()->id)
            ->exists();
        if (! $isOwner) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:stores,slug,' . $id . ',Id_stores',
            'city' => 'required|string|max:255',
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

        $store->fill($validated);
        $store->save();
        return response()->json(['successMsg' => 'Store updated successfully', 'store' => $store]);
    }

    public function destroy(Request $request, $id)
    {
        $store = Store::find($id);

        if (!$store) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        $isOwner = DB::table('store_owners')
            ->where('Id_stores', $store->Id_stores)
            ->where('user_id', $request->user()->id)
            ->exists();
        if (! $isOwner) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $store->delete();
        return response()->json(['successMsg' => 'Store deleted successfully']);
    }
}
