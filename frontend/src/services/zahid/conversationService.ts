import type { AssistantChatMessage, AssistantResponse, ZahidApiMessage, ZahidConversation } from '../../types/zahid';
import { apiRequest } from './api';

const AI_URL = ((import.meta.env.VITE_AI_URL as string | undefined) ?? 'http://127.0.0.1:8001').replace(/\/$/, '');

export interface SendMessageResponse {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  suggestions?: AssistantResponse;
}

export function openConversation(title?: string): Promise<ZahidConversation> {
  return apiRequest<ZahidConversation>('/api/conversation/open', {
    method: 'POST',
    body: JSON.stringify({ title: title ?? 'Shopping Assistant' }),
  });
}

export function getMessages(): Promise<ZahidApiMessage[]> {
  return apiRequest<ZahidApiMessage[]>('/api/conversation/messages');
}

export function sendMessage(content: string): Promise<SendMessageResponse> {
  return apiRequest<SendMessageResponse>('/api/conversation/messages', {
    method: 'POST',
    body: JSON.stringify({ role: 'user', content }),
  });
}

export async function sendGuestMessage(
  message: string,
  history: AssistantChatMessage[],
): Promise<AssistantResponse> {
  let response: Response;
  try {
    response = await fetch(`${AI_URL}/assist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        history: history.slice(-6).map((item) => ({ role: item.role, content: item.content })),
      }),
    });
  } catch {
    throw new Error(`Could not connect to AI server at ${AI_URL}. Start it with: python backend/app/Services/Zahid/ai_assistant.py --serve`);
  }

  if (!response.ok) {
    throw new Error('AI server returned an error.');
  }

  return response.json() as Promise<AssistantResponse>;
}

export function finishConversation(): Promise<{ message: string }> {
  return apiRequest<{ message: string }>('/api/conversation/finish', {
    method: 'DELETE',
  });
}
