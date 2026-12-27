import type { AssistantResponse, ZahidApiMessage, ZahidConversation } from '../../types/zahid';
import { apiRequest } from './api';

export interface SendMessageResponse {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  suggestions?: AssistantResponse;
}

export function openConversation(title = 'Shopping Assistant'): Promise<ZahidConversation> {
  return apiRequest<ZahidConversation>('/api/conversation/open', {
    method: 'POST',
    body: JSON.stringify({ title }),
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

export function finishConversation(): Promise<{ message: string }> {
  return apiRequest<{ message: string }>('/api/conversation/finish', {
    method: 'DELETE',
  });
}
