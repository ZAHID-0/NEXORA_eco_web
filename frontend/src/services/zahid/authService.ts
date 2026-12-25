import type { ZahidAuthResponse, ZahidUser } from '../../types/zahid';
import { apiRequest, clearAuthToken, setAuthToken } from './api';

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<ZahidAuthResponse> {
  const data = await apiRequest<ZahidAuthResponse>('/api/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setAuthToken(data.token);
  return data;
}

export async function loginUser(email: string, password: string): Promise<ZahidAuthResponse> {
  const data = await apiRequest<ZahidAuthResponse>('/api/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setAuthToken(data.token);
  return data;
}

export async function logoutUser(): Promise<void> {
  try {
    await apiRequest<{ message: string }>('/api/logout', { method: 'POST' });
  } finally {
    clearAuthToken();
  }
}

export function getMe(): Promise<ZahidUser> {
  return apiRequest<ZahidUser>('/api/me');
}

export function updateMe(payload: Partial<ZahidUser>): Promise<ZahidUser> {
  return apiRequest<ZahidUser>('/api/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}
