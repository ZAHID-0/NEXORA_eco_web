<?php

namespace App\Http\Controllers\Manal;

use App\Http\Controllers\Controller;
use App\Models\Manal\Review;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index($product)
    {
        $listOfReviews = Review::where('Id_products', $product)->get();
        return response()->json(compact('listOfReviews'));
    }

    public function store(Request $request, $product)
    {
        $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:2000',
        ]);

        $review = new Review;
        $review->rating = $request->input('rating');
        $review->comment = $request->input('comment');
        $review->Id_products = $product;
        $review->Id_USER = $request->user()->id;

        $review->save();
        return response()->json(['successMsg' => 'Review added successfully', 'review' => $review], 201);
    }

    public function update(Request $request, $id)
    {
        $review = Review::find($id);

        if (!$review) {
            return response()->json(['errorMsg' => 'Review not found'], 404);
        }

        if ($review->Id_USER !== $request->user()->id) {
            return response()->json(['errorMsg' => 'Unauthorized'], 403);
        }

        $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:2000',
        ]);

        $review->rating = $request->input('rating');
        $review->comment = $request->input('comment');

        $review->save();
        return response()->json(['successMsg' => 'Review updated successfully', 'review' => $review]);
    }

    public function destroy(Request $request, $id)
    {
        $review = Review::find($id);

        if (!$review) {
            return response()->json(['errorMsg' => 'Review not found'], 404);
        }

        if ($review->Id_USER !== $request->user()->id) {
            return response()->json(['errorMsg' => 'Unauthorized'], 403);
        }

        $review->delete();
        return response()->json(['successMsg' => 'Review deleted successfully']);
    }
}
