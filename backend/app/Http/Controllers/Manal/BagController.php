<?php

namespace App\Http\Controllers\Manal;

use App\Http\Controllers\Controller;
use App\Models\Oussama\ProductVariant;
use App\Models\Zahid\BagItem;
use Illuminate\Http\Request;

class BagController extends Controller
{
    public function index(Request $request)
    {
        $items = BagItem::with('productVariant.product.store')
            ->where('user_id', $request->user()->id)
            ->orderBy('id')
            ->get();

        return response()->json(['items' => $items]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_variant_id' => ['required', 'integer', 'exists:product_variants,id'],
        ]);

        $item = BagItem::where('user_id', $request->user()->id)
            ->where('product_variant_id', $validated['product_variant_id'])
            ->first();

        if (! $item) {
            $item = BagItem::create([
                'user_id' => $request->user()->id,
                'product_variant_id' => $validated['product_variant_id'],
            ]);
        }

        $item->load('productVariant.product.store');

        return response()->json([
            'item' => $item,
            'duplicate' => ! $item->wasRecentlyCreated,
        ], $item->wasRecentlyCreated ? 201 : 200);
    }

    public function update(Request $request, $id)
    {
        return response()->json([
            'errorMsg' => 'Bag items do not support quantity updates',
        ], 422);
    }

    public function destroy(Request $request, $id)
    {
        $item = BagItem::where('user_id', $request->user()->id)->find($id);

        if (! $item) {
            return response()->json(['errorMsg' => 'Bag item not found'], 404);
        }

        $item->delete();

        return response()->json(['successMsg' => 'Item removed from bag']);
    }

    public function clear(Request $request)
    {
        BagItem::where('user_id', $request->user()->id)->delete();

        return response()->json(['successMsg' => 'Bag cleared']);
    }
}
