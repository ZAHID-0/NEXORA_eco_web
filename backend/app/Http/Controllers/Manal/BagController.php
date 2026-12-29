<?php

namespace App\Http\Controllers\Manal;

use App\Http\Controllers\Controller;
use App\Models\Oussama\ProductVariant;
use App\Models\Zahid\Shopper;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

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

        $variantIsAvailable = ProductVariant::query()
            ->whereKey($validated['product_variant_id'])
            ->where('stock', '>', 0)
            ->whereHas('product', static fn ($query) => $query->where('status', 'active'))
            ->exists();

        if (! $variantIsAvailable) {
            throw ValidationException::withMessages([
                'product_variant_id' => ['This product option is no longer available.'],
            ]);
        }

        $shopper = $this->shopperFor($request);
        $item = $shopper->bagItems()->firstOrCreate([
            'product_variant_id' => $validated['product_variant_id'],
        ]);

        $item->load('productVariant.product.store');

        return response()->json([
            'item' => $item,
            'duplicate' => ! $item->wasRecentlyCreated,
        ], $item->wasRecentlyCreated ? 201 : 200);
    }

    public function update(Request $request, $id)
    {
        $shopper = $this->shopperFor($request);
        if (! $shopper->bagItems()->whereKey($id)->exists()) {
            return response()->json(['errorMsg' => 'Bag item not found'], 404);
        }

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
