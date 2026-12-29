<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Oussama\Address;
use Illuminate\Http\Request;

class AddressController extends Controller
{
    public function index(Request $request)
    {
        if (! $request->user()->shopper) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $addresses = Address::where('user_id', $request->user()->id)
            ->orderByDesc('is_default')
            ->orderByDesc('id')
            ->get();

        return response()->json(['addresses' => $addresses]);
    }

    public function store(Request $request)
    {
        if (! $request->user()->shopper) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'label' => 'required|string|max:100',
            'street' => 'required|string|max:255',
            'city' => 'required|string|max:100',
            'postal_code' => 'nullable|string|max:30',
            'country' => 'nullable|string|max:100',
            'is_default' => 'nullable|boolean',
        ]);

        $userId = $request->user()->id;
        $hasAddresses = Address::where('user_id', $userId)->exists();
        $isDefault = ($validated['is_default'] ?? false) || ! $hasAddresses;

        if ($isDefault) {
            Address::where('user_id', $userId)->update(['is_default' => false]);
        }

        $address = Address::create([
            'user_id' => $userId,
            'label' => $validated['label'],
            'street' => $validated['street'],
            'city' => $validated['city'],
            'postal_code' => $validated['postal_code'] ?? null,
            'country' => $validated['country'] ?? 'Morocco',
            'is_default' => $isDefault,
        ]);

        return response()->json(['address' => $address], 201);
    }

    public function update(Request $request, $id)
    {
        if (! $request->user()->shopper) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $address = Address::where('user_id', $request->user()->id)->find($id);
        if (! $address) {
            return response()->json(['errorMsg' => 'Address not found'], 404);
        }

        $validated = $request->validate([
            'label' => 'sometimes|required|string|max:100',
            'street' => 'sometimes|required|string|max:255',
            'city' => 'sometimes|required|string|max:100',
            'postal_code' => 'sometimes|nullable|string|max:30',
            'country' => 'sometimes|nullable|string|max:100',
            'is_default' => 'sometimes|boolean',
        ]);

        if ($validated['is_default'] ?? false) {
            Address::where('user_id', $request->user()->id)
                ->where('id', '!=', $address->id)
                ->update(['is_default' => false]);
        } elseif (($validated['is_default'] ?? null) === false && $address->is_default) {
            $validated['is_default'] = true;
        }

        $address->fill($validated);
        $address->save();

        return response()->json(['address' => $address]);
    }

    public function destroy(Request $request, $id)
    {
        if (! $request->user()->shopper) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $userId = $request->user()->id;
        $address = Address::where('user_id', $userId)->find($id);
        if (! $address) {
            return response()->json(['errorMsg' => 'Address not found'], 404);
        }

        $wasDefault = (bool) $address->is_default;
        $address->delete();

        if ($wasDefault) {
            $next = Address::where('user_id', $userId)->orderByDesc('id')->first();
            if ($next) {
                $next->is_default = true;
                $next->save();
            }
        }

        return response()->json(['successMsg' => 'Address deleted']);
    }
}
