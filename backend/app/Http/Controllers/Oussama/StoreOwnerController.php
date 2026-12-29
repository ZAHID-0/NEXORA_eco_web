<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Manal\Store;
use App\Models\Zahid\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StoreOwnerController extends Controller
{
    public function index(Request $request, $store)
    {
        $selectedStore = Store::with('seller')->find($store);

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

        $owners = DB::table('store_owners')
            ->join('users', 'users.id', '=', 'store_owners.user_id')
            ->where('store_owners.Id_stores', $selectedStore->Id_stores)
            ->orderBy('users.name')
            ->get(['users.id as user_id', 'users.name', 'users.avatar_url']);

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

        $isOwner = DB::table('store_owners')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->where('user_id', $request->user()->id)
            ->exists();

        if (!$isOwner) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $targetUser = User::find($user);

        if (!$targetUser) {
            return response()->json(['errorMsg' => 'User not found'], 404);
        }

        if (! $targetUser->seller) {
            return response()->json([
                'errorMsg' => 'Only seller accounts can be added as store owners.',
            ], 422);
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

        $inserted = DB::table('store_owners')->insertOrIgnore([
            'Id_stores' => $selectedStore->Id_stores,
            'user_id' => $targetUser->id,
            'created_at' => now(),
        ]);

        return response()->json([
            'successMsg' => $inserted ? 'Owner added successfully' : 'User is already an owner of this store',
        ], $inserted ? 201 : 200);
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

        if ((int) $selectedStore->seller?->user_id === (int) $targetUser->id) {
            return response()->json([
                'errorMsg' => 'The principal store owner cannot be removed.',
            ], 422);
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