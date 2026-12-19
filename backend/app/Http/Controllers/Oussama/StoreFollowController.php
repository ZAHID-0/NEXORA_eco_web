<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Manal\Store;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StoreFollowController extends Controller
{
    public function store(Request $request, Store $store): JsonResponse
    {
        DB::table('store_follows')->updateOrInsert(
            ['user_id' => $request->user()->id, 'store_id' => $store->id],
            ['created_at' => now()]
        );

        return response()->json(['following' => true, 'store_id' => $store->id], 201);
    }

    public function destroy(Request $request, Store $store): JsonResponse
    {
        DB::table('store_follows')
            ->where('user_id', $request->user()->id)
            ->where('store_id', $store->id)
            ->delete();

        return response()->json(['following' => false, 'store_id' => $store->id]);
    }
}
