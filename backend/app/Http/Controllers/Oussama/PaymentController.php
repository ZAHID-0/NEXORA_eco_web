<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Oussama\Payment;
use App\Models\Zahid\Order;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function index(Request $request, Order $order)
    {
        if ((int) $order->user_id !== (int) $request->user()->id) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        return response()->json([
            'payments' => $order->payments()->latest()->get(),
        ]);
    }

    public function store(Request $request, Order $order)
    {
        if ((int) $order->user_id !== (int) $request->user()->id) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'provider' => ['required', 'string', 'max:100'],
            'provider_reference' => ['nullable', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'min:0'],
            'currency' => ['nullable', 'string', 'max:10'],
        ]);

        if (round((float) $validated['amount'], 2) !== round((float) $order->total, 2)) {
            return response()->json([
                'errorMsg' => 'Payment amount must equal the order total',
            ], 422);
        }

        $payment = $order->payments()->create([
            'provider' => $validated['provider'],
            'provider_reference' => $validated['provider_reference'] ?? null,
            'amount' => $validated['amount'],
            'currency' => $validated['currency'] ?? 'MAD',
            'status' => 'pending',
            'paid_at' => null,
        ]);

        return response()->json(['payment' => $payment], 201);
    }
}
