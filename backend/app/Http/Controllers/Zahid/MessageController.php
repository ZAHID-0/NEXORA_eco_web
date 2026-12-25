<?php

namespace App\Http\Controllers\Zahid;

use App\Http\Controllers\Controller;
use App\Services\Zahid\AssistantService;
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

    public function store(Request $request, AssistantService $assistant)
    {
        $validated = $request->validate([
            'content' => ['required', 'string', 'max:2000'],
            'role' => ['sometimes', 'string', 'in:user,assistant'],
        ]);

        $conversation = $request->user()->conversation;

        if (! $conversation) {
            $conversation = $request->user()->conversation()->create([
                'title' => mb_substr($validated['content'], 0, 80),
            ]);
        }

        $role = $validated['role'] ?? 'user';

        $history = $conversation->messages()
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get(['role', 'content'])
            ->reverse()
            ->values()
            ->map(static fn ($msg) => [
                'role' => $msg->role,
                'content' => $msg->content,
            ])
            ->all();

        $userMessage = $conversation->messages()->create([
            'role' => $role,
            'content' => $validated['content'],
        ]);

        if ($role !== 'user') {
            return $userMessage;
        }

        $suggestion = $assistant->reply($validated['content'], $history);

        $assistantMessage = $conversation->messages()->create([
            'role' => 'assistant',
            'content' => $suggestion['reply'] ?? '',
        ]);

        return [
            'id' => $assistantMessage->id,
            'role' => $assistantMessage->role,
            'content' => $assistantMessage->content,
            'user_message' => $userMessage,
            'assistant_message' => $assistantMessage,
            'suggestions' => $suggestion,
        ];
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
