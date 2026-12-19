<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Manal\Category;
use App\Models\Manal\Store;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StoreCategoryController extends Controller
{
    public function store(Request $request, Store $store, Category $category): JsonResponse
    {
        $this->authorizeStoreMember($request, $store);

        $now = now();
        DB::table('store_categories')->updateOrInsert(
            ['store_id' => $store->id, 'category_id' => $category->id],
            ['created_at' => $now, 'updated_at' => $now]
        );

        return response()->json(['store_id' => $store->id, 'category_id' => $category->id], 201);
    }

    public function destroy(Request $request, Store $store, Category $category): JsonResponse
    {
        $this->authorizeStoreMember($request, $store);

        DB::table('store_categories')
            ->where('store_id', $store->id)
            ->where('category_id', $category->id)
            ->delete();

        return response()->json(['message' => 'Category detached from store.']);
    }

    private function authorizeStoreMember(Request $request, Store $store): void
    {
        $userId = $request->user()?->id ?? abort(401);

        $isMember = DB::table('store_owners')
            ->where('store_id', $store->id)
            ->where('user_id', $userId)
            ->whereIn('role', ['owner', 'manager'])
            ->exists();

        if (!$isMember && (int) ($store->owner_id ?? 0) !== (int) $userId) {
            abort(403, 'You do not have permission to manage categories for this store.');
        }
    }
}
