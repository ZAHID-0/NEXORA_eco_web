<?php

namespace App\Http\Controllers\Zahid;

use App\Http\Controllers\Controller;
use App\Models\Zahid\Message;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    public function index(Request $request)
    {
        $conversation = $request->user()->conversation;

        if (! $conversation) {
            return [];
        }

        return $conversation->messages()->orderBy('created_at')->get();
    }

    public function store(Request $request)
    {
        $conversation = $request->user()->conversation;

        if (! $conversation) {
            $conversation = $request->user()->conversation()->create([
                'title' => null,
            ]);
        }

        $message = $conversation->messages()->create([
            'role' => $request->input('role'),
            'content' => $request->input('content'),
        ]);

        return $message;
    }

    public function finish(Request $request)
    {
        $conversation = $request->user()->conversation;

        if (! $conversation) {
            return ['message' => 'Chat session finished'];
        }

        $conversation->messages()->delete();

        return ['message' => 'Chat session finished'];
    }
}
