<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Manal\Store;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StoreFollowController extends Controller
{
    public function index(Request $request)
    {
        abort_unless($request->user()->shopper, 403, 'Only shoppers can view followed stores.');

        $followedStoreIds = DB::table('store_follows')
            ->where('user_id', $request->user()->id)
            ->orderBy('Id_stores')
            ->pluck('Id_stores')
            ->map(static fn ($id) => (string) $id)
            ->values()
            ->all();

        return response()->json(['followedStoreIds' => $followedStoreIds]);
    }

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
