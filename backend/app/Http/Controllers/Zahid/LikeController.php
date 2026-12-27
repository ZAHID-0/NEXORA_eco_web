<?php

namespace App\Http\Controllers\Zahid;

use App\Http\Controllers\Controller;
use App\Models\Oussama\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LikeController extends Controller
{
    public function index(Request $request)
    {
        $ids = DB::table('product_likes')
            ->where('user_id', $request->user()->id)
            ->pluck('product_id')
            ->map(static fn ($id) => (string) $id)
            ->values()
            ->all();

        return response()->json(['likedProductIds' => $ids]);
    }

    public function toggle(Request $request, $product)
    {
        $selectedProduct = Product::find($product);

        if (! $selectedProduct) {
            return response()->json(['errorMsg' => 'Product not found'], 404);
        }

        $userId = $request->user()->id;
        $query = DB::table('product_likes')
            ->where('user_id', $userId)
            ->where('product_id', $selectedProduct->id);

        if ($query->exists()) {
            $query->delete();
            $liked = false;
        } else {
            DB::table('product_likes')->insert([
                'user_id' => $userId,
                'product_id' => $selectedProduct->id,
                'created_at' => now(),
            ]);
            $liked = true;
        }

        return response()->json([
            'liked' => $liked,
            'product_id' => (string) $selectedProduct->id,
        ]);
    }
}
