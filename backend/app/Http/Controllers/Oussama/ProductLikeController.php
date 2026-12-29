<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Oussama\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProductLikeController extends Controller
{
    public function index(Request $request)
    {
        $this->ensureShopper($request);

        $ids = DB::table('product_likes')
            ->where('user_id', $request->user()->id)
            ->orderBy('product_id')
            ->pluck('product_id')
            ->map(static fn ($id) => (string) $id)
            ->values()
            ->all();

        return response()->json(['likedProductIds' => $ids]);
    }

    public function store(Request $request, $product)
    {
        $this->ensureShopper($request);
        $selectedProduct = Product::find($product);

        if (!$selectedProduct) {
            return response()->json(['errorMsg' => 'Product not found'], 404);
        }

        $userId = $request->user()->id;

        $inserted = DB::table('product_likes')
            ->insertOrIgnore([
                'user_id' => $userId,
                'product_id' => $selectedProduct->id,
                'created_at' => now(),
            ]);

        return response()->json([
            'successMsg' => $inserted ? 'Product liked successfully' : 'Product already liked',
            'liked' => true,
            'likes_count' => DB::table('product_likes')
                ->where('product_id', $selectedProduct->id)
                ->count(),
        ], $inserted ? 201 : 200);
    }

    public function destroy(Request $request, $product)
    {
        $this->ensureShopper($request);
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

    public function toggle(Request $request, $product)
    {
        $this->ensureShopper($request);
        $selectedProduct = Product::find($product);

        if (! $selectedProduct) {
            return response()->json(['errorMsg' => 'Product not found'], 404);
        }

        $like = DB::table('product_likes')
            ->where('user_id', $request->user()->id)
            ->where('product_id', $selectedProduct->id);

        if ($like->exists()) {
            $like->delete();
            $liked = false;
        } else {
            DB::table('product_likes')->insertOrIgnore([
                'user_id' => $request->user()->id,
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

    private function ensureShopper(Request $request): void
    {
        abort_unless($request->user()->shopper, 403, 'Only shoppers can like products.');
    }
}
