<?php

namespace App\Http\Controllers\Zahid;

use App\Http\Controllers\Controller;
use App\Models\Oussama\OrderItem;
use App\Models\Zahid\BagItem;
use App\Models\Zahid\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        return $request->user()->orders()->latest()->get();
    }

    public function store(Request $request)
    {
        $order = new Order;
        $order->user_id = $request->user()->id;
        $order->subtotal = $request->input('subtotal');
        $order->shipping_fee = $request->input('shipping_fee', 0);
        $order->total = $request->input('total');
        $order->country = $request->input('country', 'Morocco');
        $order->status = $request->input('status', 'processing');
        $order->tracking_number = $request->input('tracking_number', 'NX-'.strtoupper(substr(uniqid(), -6)));
        $order->save();

        $items = $request->input('items', []);
        if (is_array($items)) {
            foreach ($items as $item) {
                if (isset($item['product_id'], $item['quantity'], $item['total'])) {
                    OrderItem::create([
                        'order_id' => $order->id,
                        'product_id' => $item['product_id'],
                        'quantity' => $item['quantity'],
                        'total' => $item['total'],
                    ]);
                }
            }
        }

        if ($request->boolean('clear_bag', true)) {
            BagItem::where('user_id', $request->user()->id)->delete();
        }

        return response()->json($order, 201);
    }

    public function show(Request $request, Order $order)
    {
        if ((int) $order->user_id !== (int) $request->user()->id) {
            abort(403);
        }

        return $order;
    }

    public function updateStatus(Request $request, Order $order)
    {
        if ((int) $order->user_id !== (int) $request->user()->id) {
            abort(403);
        }

        $order->status = $request->input('status');
        $order->save();

        return $order;
    }
}
