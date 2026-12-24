<?php

namespace App\Http\Controllers\Manal;

use App\Http\Controllers\Controller;
use App\Models\Manal\ImageSearch;
use Illuminate\Http\Request;

class ImageSearchController extends Controller
{
    public function search(Request $request)
    {
        if (!$request->user()) {
            return response()->json(['errorMsg' => 'Unauthenticated'], 401);
        }

        $request->validate([
            'image_url' => 'nullable|string|max:255',
            'query_text' => 'nullable|string|max:255',
        ]);

        $search = new ImageSearch;
        $search->image_url = $request->input('image_url');
        $search->query_text = $request->input('query_text');
        $search->Id_USER = $request->user()->id;

        $search->save();
        return response()->json(['successMsg' => 'Search saved successfully', 'search' => $search], 201);
    }
}
