<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class ConversationController extends Controller
{
    public function open(Request $request)
    {
        $conversation = $request->user()->conversation()->firstOrCreate([], [
            'title' => $request->input('title'),
        ]);

        return $conversation;
    }
}
