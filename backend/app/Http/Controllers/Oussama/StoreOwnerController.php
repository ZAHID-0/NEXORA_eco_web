<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Manal\Store;
use App\Models\Zahid\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StoreOwnerController extends Controller
{
    public function store(Request $request, $store, $user)
    {
        $selectedStore = Store::find($store);

        if (!$selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        $targetUser = User::find($user);

        if (!$targetUser) {
            return response()->json(['errorMsg' => 'User not found'], 404);
        }

        $isOwner = DB::table('store_owners')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->where('user_id', $request->user()->id)
            ->exists();

        if (!$isOwner) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $exists = DB::table('store_owners')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->where('user_id', $targetUser->id)
            ->exists();

        if ($exists) {
            return response()->json([
                'successMsg' => 'User is already an owner of this store',
            ], 200);
        }

        DB::table('store_owners')->insert([
            'Id_stores' => $selectedStore->Id_stores,
            'user_id' => $targetUser->id,
            'created_at' => now(),
        ]);

        return response()->json([
            'successMsg' => 'Owner added successfully',
        ], 201);
    }

    public function destroy(Request $request, $store, $user)
    {
        $selectedStore = Store::find($store);

        if (!$selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        $targetUser = User::find($user);

        if (!$targetUser) {
            return response()->json(['errorMsg' => 'User not found'], 404);
        }

        $isOwner = DB::table('store_owners')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->where('user_id', $request->user()->id)
            ->exists();

        if (!$isOwner) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $exists = DB::table('store_owners')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->where('user_id', $targetUser->id)
            ->exists();

        if (!$exists) {
            return response()->json(['errorMsg' => 'Owner not found'], 404);
        }

        $ownersCount = DB::table('store_owners')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->count();

        if ($ownersCount <= 1) {
            return response()->json([
                'errorMsg' => 'Cannot remove the last owner of this store',
            ], 422);
        }

        DB::table('store_owners')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->where('user_id', $targetUser->id)
            ->delete();

        return response()->json([
            'successMsg' => 'Owner removed successfully',
        ]);
    }
}