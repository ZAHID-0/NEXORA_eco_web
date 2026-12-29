<?php

namespace App\Http\Controllers\Zahid;

use App\Http\Controllers\Controller;
use App\Models\Manal\Seller;
use App\Models\Zahid\Shopper;
use App\Models\Zahid\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'phone' => ['nullable', 'string', 'max:30'],
            'avatar_url' => ['nullable', 'string', 'max:255'],
            'role' => ['sometimes', Rule::in(['shopper', 'seller'])],
        ]);

        $role = $validated['role'] ?? 'shopper';
        return DB::transaction(function () use ($validated, $role) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
                'phone' => $validated['phone'] ?? null,
                'avatar_url' => $validated['avatar_url'] ?? null,
            ]);

            if ($role === 'seller') {
                Seller::create(['user_id' => $user->id]);
            } else {
                Shopper::create(['user_id' => $user->id]);
            }

            $token = $user->createToken('auth_token')->plainTextToken;

            return response()->json([
                'user' => array_merge($user->toArray(), ['role' => $role]),
                'token' => $token,
            ], 201);
        });
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $validated['email'])->first();

        if ($user && $user->is_active && Hash::check($validated['password'], $user->password)) {
            $role = $user->seller()->exists() ? 'seller' : 'shopper';
            $token = $user->createToken('auth_token')->plainTextToken;

            return ['user' => array_merge($user->toArray(), ['role' => $role]), 'token' => $token];
        }

        return response()->json(['message' => 'Invalid credentials'], 401);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return ['message' => 'Logged out'];
    }
}
