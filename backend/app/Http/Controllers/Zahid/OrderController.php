<?php

namespace App\Http\Controllers\Zahid;

use App\Http\Controllers\Controller;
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
        $order->shipping_fee = $request->input('shipping_fee');
        $order->total = $request->input('total');
        $order->country = $request->input('country');
        $order->status = $request->input('status', 'processing');
        $order->tracking_number = $request->input('tracking_number');
        $order->save();

        return $order;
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
