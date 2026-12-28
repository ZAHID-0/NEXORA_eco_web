<?php

namespace App\Http\Controllers\Manal;

use App\Http\Controllers\Controller;
use App\Models\Manal\Seller;
use App\Models\Zahid\Shopper;
use Illuminate\Http\Request;

class SellerController extends Controller
{
    public function index()
    {
        $listOfSellers = Seller::with(['user', 'stores'])->get();

        return response()->json(compact('listOfSellers'));
    }

    public function show(Request $request)
    {
        $idSeller = $request->id;
        $selectedSeller = Seller::with(['user', 'stores'])->find($idSeller);

        if (! $selectedSeller) {
            return response()->json(['errorMsg' => 'Seller not found'], 404);
        }

        return response()->json(compact('selectedSeller'));
    }

    public function store(Request $request)
    {
        $seller = $request->user()->seller;

        if (! $seller) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'user_id' => 'required|integer|exists:users,id|unique:sellers,user_id',
        ]);

        if ((int) $validated['user_id'] !== (int) $request->user()->id) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        if (Shopper::where('user_id', $validated['user_id'])->exists()) {
            return response()->json([
                'errorMsg' => 'A shopper account cannot also be a seller.',
            ], 422);
        }

        $seller = Seller::create($validated);

        return response()->json([
            'successMsg' => 'Seller created successfully',
            'seller' => $seller->load(['user', 'stores']),
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $seller = Seller::find($id);

        if (! $seller) {
            return response()->json(['errorMsg' => 'Seller not found'], 404);
        }

        if (! $request->user()->seller || (int) $seller->user_id !== (int) $request->user()->id) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'user_id' => 'required|integer|exists:users,id|unique:sellers,user_id,' . $id,
        ]);

        $seller->fill($validated);
        $seller->save();

        return response()->json([
            'successMsg' => 'Seller updated successfully',
            'seller' => $seller->load(['user', 'stores']),
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $seller = Seller::find($id);

        if (! $seller) {
            return response()->json(['errorMsg' => 'Seller not found'], 404);
        }

        if (! $request->user()->seller || (int) $seller->user_id !== (int) $request->user()->id) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $seller->delete();

        return response()->json(['successMsg' => 'Seller deleted successfully']);
    }
}
