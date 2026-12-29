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
        abort_unless($request->user()->shopper, 403, 'Only shoppers can follow stores.');

        $selectedStore = Store::find($store);

        if (!$selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        $userId = $request->user()->id;

        $inserted = DB::table('store_follows')->insertOrIgnore([
            'user_id' => $userId,
            'Id_stores' => $selectedStore->Id_stores,
            'created_at' => now(),
        ]);

        $followersCount = DB::table('store_follows')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->count();

        return response()->json([
            'successMsg' => $inserted ? 'Store followed successfully' : 'Store already followed',
            'following' => true,
            'followers_count' => $followersCount,
        ], $inserted ? 201 : 200);
    }

    public function destroy(Request $request, $store)
    {
        abort_unless($request->user()->shopper, 403, 'Only shoppers can unfollow stores.');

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