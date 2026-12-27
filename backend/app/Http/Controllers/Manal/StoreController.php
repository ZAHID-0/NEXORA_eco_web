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
        $listOfStores = Store::with('seller.user')->get();
        return response()->json(compact('listOfStores'));
    }

    public function show(Request $request)
    {
        $idStore = $request->id;
        $selectedStore = Store::with('seller.user')->find($idStore);

        if (!$selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        return response()->json(compact('selectedStore'));
    }

    public function store(Request $request)
    {
        $request->validate([
            'seller_id' => 'nullable|integer|exists:sellers,id',
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:stores,slug',
            'city' => 'required|string|max:255',
            'contact_email' => 'nullable|email|max:255',
            'free_shipping_threshold' => 'nullable|numeric|min:0',
        ]);

        $store = new Store;
        $store->seller_id = $request->input('seller_id') ?? $request->user()?->seller?->id;
        $store->name = $request->input('name');
        $store->slug = $request->input('slug');
        $store->city = $request->input('city');
        $store->description = $request->input('description');
        $store->logo_url = $request->input('logo_url');
        $store->banner_url = $request->input('banner_url');
        $store->theme_color = $request->input('theme_color');
        $store->shipping_policy = $request->input('shipping_policy');
        $store->return_policy = $request->input('return_policy');
        $store->contact_email = $request->input('contact_email');
        $store->contact_phone = $request->input('contact_phone');
        $store->free_shipping_threshold = $request->input('free_shipping_threshold');

        $store->save();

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

        $request->validate([
            'seller_id' => 'nullable|integer|exists:sellers,id',
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:stores,slug,' . $id . ',Id_stores',
            'city' => 'required|string|max:255',
            'contact_email' => 'nullable|email|max:255',
            'free_shipping_threshold' => 'nullable|numeric|min:0',
        ]);

        if ($request->has('seller_id')) {
            $store->seller_id = $request->input('seller_id');
        }
        $store->name = $request->input('name');
        $store->slug = $request->input('slug');
        $store->city = $request->input('city');
        $store->description = $request->input('description');
        $store->logo_url = $request->input('logo_url');
        $store->banner_url = $request->input('banner_url');
        $store->theme_color = $request->input('theme_color');
        $store->shipping_policy = $request->input('shipping_policy');
        $store->return_policy = $request->input('return_policy');
        $store->contact_email = $request->input('contact_email');
        $store->contact_phone = $request->input('contact_phone');
        $store->free_shipping_threshold = $request->input('free_shipping_threshold');

        $store->save();
        return response()->json(['successMsg' => 'Store updated successfully', 'store' => $store]);
    }

    public function destroy(Request $request, $id)
    {
        $store = Store::find($id);

        if (!$store) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        $store->delete();
        return response()->json(['successMsg' => 'Store deleted successfully']);
    }
}
