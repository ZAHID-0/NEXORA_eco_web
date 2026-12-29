<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Manal\Store;
use Illuminate\Http\Request;

class StoreOwnerController extends Controller
{
    public function index(Request $request, $store)
    {
        $selectedStore = Store::with(['seller.user'])->find($store);

        if (! $selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        if (! $selectedStore->isOwnedBy((int) $request->user()->id)) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $owner = $selectedStore->seller?->user;
        $owners = $owner ? collect([[
            'user_id' => $owner->id,
            'name' => $owner->name,
            'avatar_url' => $owner->avatar_url,
        ]]) : collect();

        return response()->json([
            'owners' => $owners,
            'principal_owner_user_id' => $selectedStore->seller?->user_id,
        ]);
    }

    public function store(Request $request, $store, $user)
    {
        $selectedStore = Store::find($store);

        if (!$selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        if (! $selectedStore->isOwnedBy((int) $request->user()->id)) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        return response()->json([
            'errorMsg' => 'Each store has exactly one owner; additional owners are not supported.',
        ], 409);
    }

    public function destroy(Request $request, $store, $user)
    {
        $selectedStore = Store::find($store);

        if (!$selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        if (! $selectedStore->isOwnedBy((int) $request->user()->id)) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        if ((int) $selectedStore->seller?->user_id === (int) $user) {
            return response()->json([
                'errorMsg' => 'The principal store owner cannot be removed.',
            ], 422);
        }

        return response()->json(['errorMsg' => 'Only the principal seller owns this store.'], 404);
    }
}