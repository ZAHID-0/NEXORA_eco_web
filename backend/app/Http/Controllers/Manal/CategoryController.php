<?php

namespace App\Http\Controllers\Manal;

use App\Http\Controllers\Controller;
use App\Models\Manal\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index()
    {
        $listOfCategories = Category::all();
        return response()->json(compact('listOfCategories'));
    }

    public function show(Request $request)
    {
        $idCategory = $request->id;
        $selectedCategory = Category::find($idCategory);

        if (!$selectedCategory) {
            return response()->json(['errorMsg' => 'Category not found'], 404);
        }

        return response()->json(compact('selectedCategory'));
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:categories,slug',
            'category_type' => 'required|string|max:50',
        ]);

        $category = new Category;
        $category->name = $request->input('name');
        $category->slug = $request->input('slug');
        $category->category_type = $request->input('category_type');

        $category->save();
        return response()->json(['successMsg' => 'Category created successfully', 'category' => $category], 201);
    }

    public function update(Request $request, $id)
    {
        $category = Category::find($id);

        if (!$category) {
            return response()->json(['errorMsg' => 'Category not found'], 404);
        }

        $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:categories,slug,' . $id . ',Id_categories',
            'category_type' => 'required|string|max:50',
        ]);

        $category->name = $request->input('name');
        $category->slug = $request->input('slug');
        $category->category_type = $request->input('category_type');

        $category->save();
        return response()->json(['successMsg' => 'Category updated successfully', 'category' => $category]);
    }

    public function destroy(Request $request, $id)
    {
        $category = Category::find($id);

        if (!$category) {
            return response()->json(['errorMsg' => 'Category not found'], 404);
        }

        $category->delete();
        return response()->json(['successMsg' => 'Category deleted successfully']);
    }
}
