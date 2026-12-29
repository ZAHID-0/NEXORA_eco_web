<?php

namespace App\Http\Controllers\Manal;

use App\Http\Controllers\Controller;
use App\Models\Manal\BagItem;
use App\Models\Oussama\ProductVariant;
use Illuminate\Http\Request;

class BagController extends Controller
{
    public function index(Request $request)
    {
        $shopper = $request->user()->shopper;
        if (! $shopper) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $items = $shopper->bagItems()
            ->with('productVariant.product.store')
            ->orderBy('id')
            ->get();

        return response()->json(['items' => $items]);
    }

    public function store(Request $request)
    {
        $shopper = $request->user()->shopper;
        if (! $shopper) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'product_variant_id' => 'required|integer|exists:product_variants,id',
            'quantity' => 'sometimes|integer|min:1',
        ]);

        $variant = ProductVariant::with('product')->find($validated['product_variant_id']);
        if (! $variant || $variant->product->status !== 'active' || $variant->stock === null) {
            return response()->json(['errorMsg' => 'This product option is no longer available.'], 422);
        }

        $quantity = (int) ($validated['quantity'] ?? 1);
        $item = BagItem::where('shopper_id', $shopper->id)
            ->where('product_variant_id', $variant->id)
            ->first();

        $nextQuantity = ($item ? (int) $item->quantity : 0) + $quantity;
        if ($nextQuantity > (int) $variant->stock) {
            return response()->json(['errorMsg' => 'The requested quantity exceeds the available stock.'], 422);
        }

        $duplicate = (bool) $item;
        if ($item) {
            $item->quantity = $nextQuantity;
            $item->save();
        } else {
            $item = BagItem::create([
                'shopper_id' => $shopper->id,
                'product_variant_id' => $variant->id,
                'quantity' => $quantity,
            ]);
        }

        return response()->json([
            'item' => $item->load('productVariant.product.store'),
            'duplicate' => $duplicate,
        ], $duplicate ? 200 : 201);
    }

    public function update(Request $request, $id)
    {
        $shopper = $request->user()->shopper;
        if (! $shopper) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        $item = BagItem::where('shopper_id', $shopper->id)->find($id);
        if (! $item) {
            return response()->json(['errorMsg' => 'Bag item not found'], 404);
        }

        $variant = ProductVariant::with('product')->find($item->product_variant_id);
        $quantity = (int) $validated['quantity'];

        if ($quantity > (int) $item->quantity) {
            if (! $variant || $variant->product->status !== 'active' || $variant->stock === null) {
                return response()->json(['errorMsg' => 'This product option is no longer available.'], 422);
            }
            if ($quantity > (int) $variant->stock) {
                return response()->json(['errorMsg' => 'The requested quantity exceeds the available stock.'], 422);
            }
        }

        $item->quantity = $quantity;
        $item->save();

        return response()->json(['item' => $item->load('productVariant.product.store')]);
    }

    public function destroy(Request $request, $id)
    {
        $shopper = $request->user()->shopper;
        if (! $shopper) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $item = BagItem::where('shopper_id', $shopper->id)->find($id);
        if (! $item) {
            return response()->json(['errorMsg' => 'Bag item not found'], 404);
        }

        $item->delete();

        return response()->json(['successMsg' => 'Item removed from bag']);
    }

    public function clear(Request $request)
    {
        $shopper = $request->user()->shopper;
        if (! $shopper) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        BagItem::where('shopper_id', $shopper->id)->delete();

        return response()->json(['successMsg' => 'Bag cleared']);
    }
}
