<?php

namespace App\Http\Controllers\Manal;

use App\Http\Controllers\Controller;
use App\Models\Manal\BagItem;
use App\Models\Oussama\ProductVariant;
use App\Models\Zahid\Shopper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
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
            'quantity' => ['sometimes', 'integer', 'min:1'],
        ]);

        $shopper = $this->shopperFor($request);
        $quantity = (int) ($validated['quantity'] ?? 1);

        [$item, $wasCreated] = DB::transaction(function () use ($validated, $shopper, $quantity) {
            $variant = ProductVariant::query()
                ->with('product')
                ->lockForUpdate()
                ->findOrFail($validated['product_variant_id']);

            if ($variant->product->status !== 'active' || $variant->stock === null) {
                throw ValidationException::withMessages([
                    'product_variant_id' => ['This product option is no longer available.'],
                ]);
            }

            $item = BagItem::query()
                ->where('shopper_id', $shopper->id)
                ->where('product_variant_id', $variant->id)
                ->lockForUpdate()
                ->first();
            $currentQuantity = (int) ($item?->quantity ?? 0);
            $nextQuantity = $currentQuantity + $quantity;

            if ($nextQuantity > (int) $variant->stock) {
                throw ValidationException::withMessages([
                    'quantity' => ['The requested quantity exceeds the available stock.'],
                ]);
            }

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

            return [$item->load('productVariant.product.store'), $currentQuantity === 0];
        });

        return response()->json([
            'item' => $item,
            'duplicate' => ! $wasCreated,
        ], $wasCreated ? 201 : 200);
    }

    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'quantity' => ['required', 'integer', 'min:1'],
        ]);
        $shopper = $this->shopperFor($request);
        $variantId = BagItem::query()
            ->where('shopper_id', $shopper->id)
            ->whereKey($id)
            ->value('product_variant_id');
        if (! $variantId) {
            return response()->json(['errorMsg' => 'Bag item not found'], 404);
        }

        $item = DB::transaction(function () use ($shopper, $id, $variantId, $validated) {
            $variant = ProductVariant::query()
                ->with('product')
                ->lockForUpdate()
                ->findOrFail($variantId);
            $item = BagItem::query()
                ->where('shopper_id', $shopper->id)
                ->whereKey($id)
                ->lockForUpdate()
                ->first();
            if (! $item) {
                return null;
            }

            $quantity = (int) $validated['quantity'];
            if ($quantity > (int) $item->quantity) {
                if ($variant->product->status !== 'active' || $variant->stock === null) {
                    throw ValidationException::withMessages([
                        'quantity' => ['This product option is no longer available.'],
                    ]);
                }

                if ($quantity > (int) $variant->stock) {
                    throw ValidationException::withMessages([
                        'quantity' => ['The requested quantity exceeds the available stock.'],
                    ]);
                }
            }

            $item->quantity = $quantity;
            $item->save();

            return $item->load('productVariant.product.store');
        });

        if (! $item) {
            return response()->json(['errorMsg' => 'Bag item not found'], 404);
        }

        return response()->json(['item' => $item]);
    }

    public function destroy(Request $request, $id)
    {
        $item = BagItem::query()
            ->where('shopper_id', $this->shopperFor($request)->id)
            ->find($id);

        if (! $item) {
            return response()->json(['errorMsg' => 'Bag item not found'], 404);
        }

        $item->delete();

        return response()->json(['successMsg' => 'Item removed from bag']);
    }

    public function clear(Request $request)
    {
        BagItem::query()
            ->where('shopper_id', $this->shopperFor($request)->id)
            ->delete();

        return response()->json(['successMsg' => 'Bag cleared']);
    }

    private function shopperFor(Request $request): Shopper
    {
        $shopper = $request->user()->shopper;

        abort_unless($shopper, 403, 'Only shoppers can manage a bag.');

        return $shopper;
    }
}
