<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Oussama\Address;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AddressController extends Controller
{
    public function index(Request $request)
    {
        $this->ensureShopper($request);

        $addresses = Address::where('user_id', $request->user()->id)
            ->orderByDesc('is_default')
            ->orderByDesc('id')
            ->get();

        return response()->json(['addresses' => $addresses]);
    }

    public function store(Request $request)
    {
        $this->ensureShopper($request);
        $validated = $request->validate([
            'label' => ['required', 'string', 'max:100'],
            'street' => ['required', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:100'],
            'postal_code' => ['nullable', 'string', 'max:30'],
            'country' => ['nullable', 'string', 'max:100'],
            'is_default' => ['nullable', 'boolean'],
        ]);

        $address = DB::transaction(function () use ($request, $validated) {
            $userId = $request->user()->id;
            $addresses = Address::where('user_id', $userId)->lockForUpdate();
            $hasAddresses = (clone $addresses)->exists();
            $isDefault = ($validated['is_default'] ?? false) || ! $hasAddresses;

            if ($isDefault) {
                (clone $addresses)->update(['is_default' => false]);
            }

            return Address::create([
                'user_id' => $userId,
                'label' => $validated['label'],
                'street' => $validated['street'],
                'city' => $validated['city'],
                'postal_code' => $validated['postal_code'] ?? null,
                'country' => $validated['country'] ?? 'Morocco',
                'is_default' => $isDefault,
            ]);
        });

        return response()->json(['address' => $address], 201);
    }

    public function update(Request $request, $id)
    {
        $this->ensureShopper($request);
        $validated = $request->validate([
            'label' => ['sometimes', 'required', 'string', 'max:100'],
            'street' => ['sometimes', 'required', 'string', 'max:255'],
            'city' => ['sometimes', 'required', 'string', 'max:100'],
            'postal_code' => ['sometimes', 'nullable', 'string', 'max:30'],
            'country' => ['sometimes', 'nullable', 'string', 'max:100'],
            'is_default' => ['sometimes', 'boolean'],
        ]);

        $address = DB::transaction(function () use ($request, $id, $validated) {
            $userId = $request->user()->id;
            $address = Address::where('user_id', $userId)->lockForUpdate()->find($id);

            if (! $address) {
                return null;
            }

            if ($validated['is_default'] ?? false) {
                Address::where('user_id', $userId)
                    ->whereKeyNot($address->getKey())
                    ->update(['is_default' => false]);
            } elseif (($validated['is_default'] ?? null) === false && $address->is_default) {
                $validated['is_default'] = true;
            }

            $address->fill($validated);
            $address->save();

            return $address;
        });

        if (! $address) {
            return response()->json(['errorMsg' => 'Address not found'], 404);
        }

        return response()->json(['address' => $address]);
    }

    public function destroy(Request $request, $id)
    {
        $this->ensureShopper($request);

        $deleted = DB::transaction(function () use ($request, $id) {
            $userId = $request->user()->id;
            $address = Address::where('user_id', $userId)->lockForUpdate()->find($id);

            if (! $address) {
                return false;
            }

            $wasDefault = (bool) $address->is_default;
            $address->delete();

            if ($wasDefault) {
                $replacement = Address::where('user_id', $userId)
                    ->orderByDesc('id')
                    ->first();

                if ($replacement) {
                    $replacement->is_default = true;
                    $replacement->save();
                }
            }

            return true;
        });

        if (! $deleted) {
            return response()->json(['errorMsg' => 'Address not found'], 404);
        }

        return response()->json(['successMsg' => 'Address deleted']);
    }

    private function ensureShopper(Request $request): void
    {
        abort_unless($request->user()->shopper, 403, 'Only shoppers can manage delivery addresses.');
    }
}
