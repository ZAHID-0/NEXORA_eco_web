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
        $sellers = Seller::query()
            ->with([
                'user:id,name,avatar_url',
                'store',
            ])
            ->get();

        return response()->json(['listOfSellers' => $sellers]);
    }

    public function show($id)
    {
        $seller = Seller::query()
            ->with([
                'user:id,name,avatar_url',
                'store',
            ])
            ->find($id);

        if (! $seller) {
            return response()->json(['errorMsg' => 'Seller not found'], 404);
        }

        return response()->json(['selectedSeller' => $seller]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_id' => ['required', 'integer', 'exists:users,id'],
        ]);

        if ((int) $validated['user_id'] !== (int) $request->user()->id) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $seller = $request->user()->seller;
        if ($seller) {
            return response()->json([
                'successMsg' => 'Seller profile already exists',
                'seller' => $seller->load(['user:id,name,avatar_url', 'store']),
            ]);
        }

        if (Shopper::where('user_id', $request->user()->id)->exists()) {
            return response()->json([
                'errorMsg' => 'A shopper account cannot also be a seller.',
            ], 409);
        }

        $seller = Seller::create(['user_id' => $request->user()->id]);

        return response()->json([
            'successMsg' => 'Seller created successfully',
            'seller' => $seller->load(['user:id,name,avatar_url', 'store']),
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $seller = Seller::find($id);
        if (! $seller) {
            return response()->json(['errorMsg' => 'Seller not found'], 404);
        }

        if ((int) $seller->user_id !== (int) $request->user()->id) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'user_id' => ['required', 'integer', 'exists:users,id'],
        ]);

        if ((int) $validated['user_id'] !== (int) $request->user()->id) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        return response()->json([
            'successMsg' => 'Seller profile updated successfully',
            'seller' => $seller->load(['user:id,name,avatar_url', 'store']),
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $seller = Seller::find($id);
        if (! $seller) {
            return response()->json(['errorMsg' => 'Seller not found'], 404);
        }

        if ((int) $seller->user_id !== (int) $request->user()->id) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        return response()->json([
            'errorMsg' => 'Seller roles cannot be deleted independently of their user account.',
        ], 409);
    }
}
