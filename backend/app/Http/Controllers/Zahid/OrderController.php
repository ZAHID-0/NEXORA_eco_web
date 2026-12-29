<?php

namespace App\Http\Controllers\Zahid;

use App\Http\Controllers\Controller;
use App\Models\Zahid\OrderItem;
use App\Models\Zahid\Order;
use App\Models\Manal\Store;
use App\Models\Oussama\ProductVariant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $storeIds = Store::whereHas('seller', fn ($query) => $query->where('user_id', $request->user()->id))
            ->pluck('Id_stores');

        return Order::query()
            ->where('user_id', $request->user()->id)
            ->when($storeIds->isNotEmpty(), function ($query) use ($storeIds) {
                $query->orWhereIn('store_id', $storeIds);
            })
            ->with(['store', 'orderItems.variant.product', 'payments'])
            ->latest()
            ->get();
    }

    public function store(Request $request)
    {
        abort_unless($request->user()->shopper, 403, 'Only shoppers can place orders.');

        $validated = $request->validate([
            'store_id' => ['required', 'integer', 'exists:stores,Id_stores'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_variant_id' => ['required', 'integer', 'distinct', 'exists:product_variants,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'shipping_fee' => ['nullable', 'numeric', 'min:0'],
            'country' => ['nullable', 'string', 'max:100'],
            'shipping_name' => ['nullable', 'string', 'max:255'],
            'shipping_street' => ['nullable', 'string', 'max:255'],
            'shipping_city' => ['nullable', 'string', 'max:100'],
            'shipping_postal_code' => ['nullable', 'string', 'max:30'],
            'clear_bag' => ['nullable', 'boolean'],
        ]);

        $store = Store::findOrFail($validated['store_id']);
        $shippingFee = (float) ($validated['shipping_fee'] ?? 0);

        $order = DB::transaction(function () use ($request, $validated, $store, $shippingFee) {
            $subtotal = 0;
            $preparedItems = [];

            foreach ($validated['items'] as $inputItem) {
                $variant = ProductVariant::with('product')
                    ->lockForUpdate()
                    ->find($inputItem['product_variant_id']);

                if (! $variant
                    || $variant->product->status !== 'active'
                    || (int) $variant->product->Id_stores !== (int) $store->Id_stores) {
                    throw ValidationException::withMessages([
                        'items' => ['Every item must belong to the selected store.'],
                    ]);
                }

                $quantity = (int) $inputItem['quantity'];
                if ($variant->stock === null || $variant->stock < $quantity) {
                    throw ValidationException::withMessages([
                        'items' => ['Insufficient stock for product variant '.$variant->id.'.'],
                    ]);
                }

                $unitPrice = (float) $variant->product->price;
                $lineTotal = round($unitPrice * $quantity, 2);
                $subtotal += $lineTotal;
                $preparedItems[] = [
                    'variant_id' => $variant->id,
                    'product_id' => $variant->product_id,
                    'quantity' => $quantity,
                    'unit_price' => $unitPrice,
                    'total' => $lineTotal,
                ];
            }

            $order = Order::create([
                'user_id' => $request->user()->id,
                'store_id' => $store->Id_stores,
                'subtotal' => round($subtotal, 2),
                'shipping_fee' => round($shippingFee, 2),
                'total' => round($subtotal + $shippingFee, 2),
                'country' => $validated['country'] ?? 'Morocco',
                'shipping_name' => $validated['shipping_name'] ?? null,
                'shipping_street' => $validated['shipping_street'] ?? null,
                'shipping_city' => $validated['shipping_city'] ?? null,
                'shipping_postal_code' => $validated['shipping_postal_code'] ?? null,
                'status' => 'processing',
                'tracking_number' => 'NX-'.strtoupper(substr(uniqid(), -6)),
            ]);

            foreach ($preparedItems as $preparedItem) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $preparedItem['product_id'],
                    'product_variant_id' => $preparedItem['variant_id'],
                    'quantity' => $preparedItem['quantity'],
                    'unit_price' => $preparedItem['unit_price'],
                    'total' => $preparedItem['total'],
                ]);
                ProductVariant::query()
                    ->whereKey($preparedItem['variant_id'])
                    ->decrement('stock', $preparedItem['quantity']);
            }

            if ($request->boolean('clear_bag', true)) {
                $request->user()->shopper?->bagItems()->delete();
            }

            return $order->load(['store', 'orderItems.variant.product', 'payments']);
        });

        return response()->json($order, 201);
    }

    public function show(Request $request, Order $order)
    {
        $isPurchaser = (int) $order->user_id === (int) $request->user()->id;
        $isStoreOwner = Store::with('seller')->find($order->store_id)
            ?->isOwnedBy((int) $request->user()->id) ?? false;

        if (! $isPurchaser && ! $isStoreOwner) {
            abort(403);
        }

        return $order->load(['store', 'orderItems.variant.product', 'payments']);
    }

    public function updateStatus(Request $request, Order $order)
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:processing,shipped,completed,cancelled'],
        ]);

        $result = DB::transaction(function () use ($request, $order, $validated) {
            $lockedOrder = Order::query()
                ->lockForUpdate()
                ->findOrFail($order->id);
            $userId = (int) $request->user()->id;
            $isPurchaser = (int) $lockedOrder->user_id === $userId;
            $isStoreOwner = Store::with('seller')->find($lockedOrder->store_id)
                ?->isOwnedBy($userId) ?? false;
            $nextStatus = $validated['status'];

            if (! $isPurchaser && ! $isStoreOwner) {
                return response()->json(['errorMsg' => 'Forbidden'], 403);
            }

            if ($nextStatus === $lockedOrder->status) {
                return $lockedOrder->load(['store', 'orderItems.variant.product', 'payments']);
            }

            if ($nextStatus === 'cancelled') {
                if ($lockedOrder->status !== 'processing') {
                    return response()->json([
                        'errorMsg' => 'Only processing orders can be cancelled.',
                    ], 422);
                }

                foreach ($lockedOrder->orderItems as $orderItem) {
                    $variant = ProductVariant::query()
                        ->lockForUpdate()
                        ->findOrFail($orderItem->product_variant_id);
                    $variant->stock += (int) $orderItem->quantity;
                    $variant->save();
                }
            } elseif ($nextStatus === 'completed') {
                if (! in_array($lockedOrder->status, ['processing', 'shipped'], true)) {
                    return response()->json([
                        'errorMsg' => 'Invalid order status transition.',
                    ], 422);
                }
            } else {
                if (! $isStoreOwner) {
                    return response()->json(['errorMsg' => 'Forbidden'], 403);
                }

                $allowedNextStatuses = [
                    'processing' => ['shipped', 'completed'],
                    'shipped' => ['completed'],
                    'completed' => [],
                    'cancelled' => [],
                ];

                if (! in_array($nextStatus, $allowedNextStatuses[$lockedOrder->status] ?? [], true)) {
                    return response()->json([
                        'errorMsg' => 'Invalid order status transition.',
                    ], 422);
                }
            }

            $lockedOrder->status = $nextStatus;
            $lockedOrder->save();

            return $lockedOrder->load(['store', 'orderItems.variant.product', 'payments']);
        });

        return $result;
    }
}
