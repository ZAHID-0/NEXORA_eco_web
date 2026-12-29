<?php

namespace App\Http\Controllers\Zahid;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class AccountController extends Controller
{
    public function show(Request $request)
    {
        $user = $request->user();
        $role = $user->seller()->exists() ? 'seller' : 'shopper';

        return array_merge($user->toArray(), ['role' => $role]);
    }

    public function update(Request $request)
    {
        $user = $request->user();
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email,'.$user->id],
            'phone' => ['nullable', 'string', 'max:30'],
            'avatar_url' => ['nullable', 'string', 'max:255'],
        ]);

        $user->fill($validated);
        $user->phone = $validated['phone'] ?? null;
        $user->save();

        $role = $user->seller()->exists() ? 'seller' : 'shopper';

        return array_merge($user->toArray(), ['role' => $role]);
    }
}
