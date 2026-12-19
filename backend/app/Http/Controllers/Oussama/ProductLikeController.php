<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Oussama\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProductLikeController extends Controller
{
    public function store(Request $request, Product $product): JsonResponse
    {
        DB::table('product_likes')->updateOrInsert(
            ['user_id' => $request->user()->id, 'product_id' => $product->id],
            ['created_at' => now()]
        );

        return response()->json(['liked' => true, 'product_id' => $product->id], 201);
    }

    public function destroy(Request $request, Product $product): JsonResponse
    {
        DB::table('product_likes')
            ->where('user_id', $request->user()->id)
            ->where('product_id', $product->id)
            ->delete();

        return response()->json(['liked' => false, 'product_id' => $product->id]);
    }
}
