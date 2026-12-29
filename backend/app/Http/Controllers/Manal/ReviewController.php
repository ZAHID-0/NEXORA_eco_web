<?php

namespace App\Http\Controllers\Manal;

use App\Http\Controllers\Controller;
use App\Models\Manal\Review;
use App\Models\Oussama\Product;
use App\Models\Zahid\Order;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index($product)
    {
        if (! Product::whereKey($product)->exists()) {
            return response()->json(['errorMsg' => 'Product not found'], 404);
        }

        $listOfReviews = Review::where('Id_products', $product)->get();
        return response()->json(compact('listOfReviews'));
    }

    public function store(Request $request, $product)
    {
        abort_unless($request->user()->shopper, 403, 'Only shoppers can review products.');

        $validated = $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:2000',
        ]);

        $selectedProduct = Product::find($product);
        if (! $selectedProduct) {
            return response()->json(['errorMsg' => 'Product not found'], 404);
        }

        $hasPurchased = Order::where('user_id', $request->user()->id)
            ->where('status', 'completed')
            ->whereHas('payments', function ($query) {
                $query->where('status', 'paid');
            })
            ->whereHas('orderItems', function ($query) use ($selectedProduct) {
                $query->where('product_id', $selectedProduct->id);
            })
            ->exists();

        if (! $hasPurchased) {
            return response()->json(['errorMsg' => 'You can review only purchased products'], 403);
        }

        $review = Review::firstOrCreate(
            [
                'Id_USER' => $request->user()->id,
                'Id_products' => $selectedProduct->id,
            ],
            [
                'rating' => $validated['rating'],
                'comment' => $validated['comment'] ?? null,
            ],
        );

        if (! $review->wasRecentlyCreated) {
            return response()->json(['errorMsg' => 'You already reviewed this product'], 409);
        }

        return response()->json(['successMsg' => 'Review added successfully', 'review' => $review], 201);
    }

    public function update(Request $request, $id)
    {
        $review = Review::find($id);

        if (!$review) {
            return response()->json(['errorMsg' => 'Review not found'], 404);
        }

        if ((int) $review->Id_USER !== (int) $request->user()->id) {
            return response()->json(['errorMsg' => 'Unauthorized'], 403);
        }

        abort_unless($request->user()->shopper, 403, 'Only shoppers can manage product reviews.');

        $validated = $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:2000',
        ]);

        $review->fill($validated);
        $review->save();
        return response()->json(['successMsg' => 'Review updated successfully', 'review' => $review]);
    }

    public function destroy(Request $request, $id)
    {
        $review = Review::find($id);

        if (!$review) {
            return response()->json(['errorMsg' => 'Review not found'], 404);
        }

        if ((int) $review->Id_USER !== (int) $request->user()->id) {
            return response()->json(['errorMsg' => 'Unauthorized'], 403);
        }

        abort_unless($request->user()->shopper, 403, 'Only shoppers can manage product reviews.');

        $review->delete();
        return response()->json(['successMsg' => 'Review deleted successfully']);
    }
}
