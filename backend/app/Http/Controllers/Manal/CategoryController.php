<?php

namespace App\Http\Controllers\Manal;

use App\Http\Controllers\Controller;
use App\Models\Manal\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index()
    {
        return response()->json(['listOfCategories' => Category::all()]);
    }

    public function show($id)
    {
        $selectedCategory = Category::find($id);

        if (!$selectedCategory) {
            return response()->json(['errorMsg' => 'Category not found'], 404);
        }

        return response()->json(compact('selectedCategory'));
    }

    public function store(Request $request)
    {
        if (! $request->user()->seller) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:categories,slug',
            'category_type' => 'required|in:product,store,both',
        ]);

        $category = Category::create($validated);
        return response()->json(['successMsg' => 'Category created successfully', 'category' => $category], 201);
    }

    public function update(Request $request, $id)
    {
        if (! $request->user()->seller) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $category = Category::find($id);

        if (!$category) {
            return response()->json(['errorMsg' => 'Category not found'], 404);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:categories,slug,' . $id . ',Id_categories',
            'category_type' => 'required|in:product,store,both',
        ]);

        if (
            ($validated['category_type'] === 'product' && $category->stores()->exists())
            || ($validated['category_type'] === 'store' && $category->products()->exists())
        ) {
            return response()->json([
                'errorMsg' => 'The category type cannot exclude stores or products already assigned to it.',
            ], 409);
        }

        $category->fill($validated);
        $category->save();
        return response()->json(['successMsg' => 'Category updated successfully', 'category' => $category]);
    }

    public function destroy(Request $request, $id)
    {
        if (! $request->user()->seller) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $category = Category::find($id);

        if (!$category) {
            return response()->json(['errorMsg' => 'Category not found'], 404);
        }

        if ($category->stores()->exists() || $category->products()->exists()) {
            return response()->json([
                'errorMsg' => 'A category assigned to a store or product cannot be deleted.',
            ], 409);
        }

        $category->delete();
        return response()->json(['successMsg' => 'Category deleted successfully']);
    }
}
