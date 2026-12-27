<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Oussama\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProductLikeController extends Controller
{
    public function store(Request $request, $product)
    {
        $selectedProduct = Product::find($product);

        if (!$selectedProduct) {
            return response()->json(['errorMsg' => 'Product not found'], 404);
        }

        $userId = $request->user()->id;

        $exists = DB::table('product_likes')
            ->where('user_id', $userId)
            ->where('product_id', $selectedProduct->id)
            ->exists();

        if (!$exists) {
            DB::table('product_likes')->insert([
                'user_id' => $userId,
                'product_id' => $selectedProduct->id,
                'created_at' => now(),
            ]);
        }

        $likesCount = DB::table('product_likes')
            ->where('product_id', $selectedProduct->id)
            ->count();

        return response()->json([
            'successMsg' => $exists ? 'Product already liked' : 'Product liked successfully',
            'liked' => true,
            'likes_count' => $likesCount,
        ], $exists ? 200 : 201);
    }

    public function destroy(Request $request, $product)
    {
        $selectedProduct = Product::find($product);

        if (!$selectedProduct) {
            return response()->json(['errorMsg' => 'Product not found'], 404);
        }

        $userId = $request->user()->id;

        DB::table('product_likes')
            ->where('user_id', $userId)
            ->where('product_id', $selectedProduct->id)
            ->delete();

        $likesCount = DB::table('product_likes')
            ->where('product_id', $selectedProduct->id)
            ->count();

        return response()->json([
            'successMsg' => 'Product unliked successfully',
            'liked' => false,
            'likes_count' => $likesCount,
        ]);
    }
}