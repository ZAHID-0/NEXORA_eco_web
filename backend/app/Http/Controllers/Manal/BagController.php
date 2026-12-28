<?php

namespace App\Http\Controllers\Manal;

use App\Http\Controllers\Controller;
use App\Models\Zahid\Shopper;
use Illuminate\Http\Request;

class BagController extends Controller
{
    public function index(Request $request)
    {
        $items = $this->shopperFor($request)->bagItems()
            ->with('productVariant.product.store')
            ->orderBy('id')
            ->get();

        return response()->json(['items' => $items]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_variant_id' => ['required', 'integer', 'exists:product_variants,id'],
        ]);

        $shopper = $this->shopperFor($request);
        $item = $shopper->bagItems()
            ->where('product_variant_id', $validated['product_variant_id'])
            ->first();

        if (! $item) {
            $item = $shopper->bagItems()->create([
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
        $item = $this->shopperFor($request)->bagItems()->find($id);

        if (! $item) {
            return response()->json(['errorMsg' => 'Bag item not found'], 404);
        }

        $item->delete();

        return response()->json(['successMsg' => 'Item removed from bag']);
    }

    public function clear(Request $request)
    {
        $this->shopperFor($request)->bagItems()->delete();

        return response()->json(['successMsg' => 'Bag cleared']);
    }

    private function shopperFor(Request $request): Shopper
    {
        $shopper = $request->user()->shopper;

        abort_unless($shopper, 403, 'Only shoppers can manage a bag.');

        return $shopper;
    }
}
