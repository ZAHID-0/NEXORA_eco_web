<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Manal\Store;
use App\Models\Zahid\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StoreOwnerController extends Controller
{
    public function store(Request $request, Store $store, User $user): JsonResponse
    {
        $this->authorizeStoreOwner($request, $store);

        $validated = $request->validate(['role' => ['sometimes', 'in:owner,manager']]);
        $role = $validated['role'] ?? 'manager';
        $now = now();

        DB::table('store_owners')->updateOrInsert(
            ['store_id' => $store->id, 'user_id' => $user->id],
            ['role' => $role, 'created_at' => $now, 'updated_at' => $now]
        );

        return response()->json(['store_id' => $store->id, 'user_id' => $user->id, 'role' => $role], 201);
    }

    public function destroy(Request $request, Store $store, User $user): JsonResponse
    {
        $this->authorizeStoreOwner($request, $store);

        $result = DB::transaction(function () use ($store, $user) {
            $records = DB::table('store_owners')
                ->where('store_id', $store->id)
                ->lockForUpdate()
                ->get();

            $target = $records->firstWhere('user_id', $user->id);
            if (!$target) {
                return ['status' => 404, 'message' => 'Store member not found.'];
            }

            // Last-owner protection: never count managers as owners.
            if ($target->role === 'owner' && $records->where('role', 'owner')->count() <= 1) {
                return ['status' => 422, 'message' => 'A store must retain at least one owner.'];
            }

            DB::table('store_owners')
                ->where('store_id', $store->id)
                ->where('user_id', $user->id)
                ->delete();

            return ['status' => 200, 'message' => 'Store member removed.'];
        });

        return response()->json(['message' => $result['message']], $result['status']);
    }

    private function authorizeStoreOwner(Request $request, Store $store): void
    {
        $userId = $request->user()?->id ?? abort(401);

        $isOwner = DB::table('store_owners')
            ->where('store_id', $store->id)
            ->where('user_id', $userId)
            ->where('role', 'owner')
            ->exists();

        if (!$isOwner && (int) ($store->owner_id ?? 0) !== (int) $userId) {
            abort(403, 'Only store owners can manage store ownership.');
        }
    }
}
