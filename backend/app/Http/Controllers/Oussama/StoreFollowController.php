<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Manal\Store;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StoreFollowController extends Controller
{
    public function store(Request $request, $store)
    {
        $selectedStore = Store::find($store);

        if (!$selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        $userId = $request->user()->id;

        $exists = DB::table('store_follows')
            ->where('user_id', $userId)
            ->where('Id_stores', $selectedStore->Id_stores)
            ->exists();

        if (!$exists) {
            DB::table('store_follows')->insert([
                'user_id' => $userId,
                'Id_stores' => $selectedStore->Id_stores,
                'created_at' => now(),
            ]);
        }

        $followersCount = DB::table('store_follows')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->count();

        return response()->json([
            'successMsg' => $exists ? 'Store already followed' : 'Store followed successfully',
            'following' => true,
            'followers_count' => $followersCount,
        ], $exists ? 200 : 201);
    }

    public function destroy(Request $request, $store)
    {
        $selectedStore = Store::find($store);

        if (!$selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        $userId = $request->user()->id;

        DB::table('store_follows')
            ->where('user_id', $userId)
            ->where('Id_stores', $selectedStore->Id_stores)
            ->delete();

        $followersCount = DB::table('store_follows')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->count();

        return response()->json([
            'successMsg' => 'Store unfollowed successfully',
            'following' => false,
            'followers_count' => $followersCount,
        ]);
    }
}