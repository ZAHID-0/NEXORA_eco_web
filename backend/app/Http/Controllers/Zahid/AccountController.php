<?php

namespace App\Http\Controllers\Zahid;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class AccountController extends Controller
{
    private function formatUser($user): array
    {
        $role = $user->seller()->exists() ? 'seller' : 'shopper';

        return array_merge($user->toArray(), ['role' => $role]);
    }

    public function show(Request $request)
    {
        return $this->formatUser($request->user());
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

        $user->name = $validated['name'];
        $user->email = $validated['email'];
        $user->phone = $validated['phone'] ?? null;
        if (array_key_exists('avatar_url', $validated)) {
            $user->avatar_url = $validated['avatar_url'];
        }
        $user->save();

        return $this->formatUser($user);
    }
}
