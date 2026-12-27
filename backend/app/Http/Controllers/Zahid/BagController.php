<?php

namespace App\Http\Controllers\Zahid;

use App\Http\Controllers\Controller;
use App\Models\Oussama\Product;
use App\Models\Zahid\BagItem;
use Illuminate\Http\Request;

class BagController extends Controller
{
    public function index(Request $request)
    {
        $items = BagItem::with('product.store')
            ->where('user_id', $request->user()->id)
            ->orderBy('id')
            ->get();

        return response()->json(['items' => $items]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['nullable', 'integer', 'min:1'],
            'variant' => ['nullable', 'string', 'max:100'],
        ]);

        $userId = $request->user()->id;
        $product = Product::findOrFail($validated['product_id']);
        $variant = isset($validated['variant']) && trim($validated['variant']) !== ''
            ? trim($validated['variant'])
            : null;
        $qty = $validated['quantity'] ?? 1;

        $item = BagItem::where('user_id', $userId)
            ->where('product_id', $product->id)
            ->where('variant', $variant)
            ->first();

        if ($item) {
            $item->quantity += $qty;
            $item->save();
        } else {
            $item = BagItem::create([
                'user_id' => $userId,
                'product_id' => $product->id,
                'variant' => $variant,
                'quantity' => $qty,
            ]);
        }

        return response()->json(['item' => $item], 201);
    }

    public function update(Request $request, $id)
    {
        $item = BagItem::where('user_id', $request->user()->id)->find($id);

        if (! $item) {
            return response()->json(['errorMsg' => 'Bag item not found'], 404);
        }

        $validated = $request->validate([
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        $item->quantity = $validated['quantity'];
        $item->save();

        return response()->json(['item' => $item]);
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
