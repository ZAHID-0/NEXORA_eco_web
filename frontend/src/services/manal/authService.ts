import { apiRequest, clearAuthToken, setAuthToken } from './api';
import { notifyAuthUpdated } from '../zahid/api';
import type { UserRole } from '../../types/manal';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  avatar_url?: string | null;
  role: UserRole;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
}

export async function register(payload: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
}): Promise<AuthResponse> {
  const response = await apiRequest<AuthResponse>('/api/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setAuthToken(response.token);
  window.localStorage.setItem('auth_user', JSON.stringify(response.user));
  notifyAuthUpdated();
  return response;
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const response = await apiRequest<AuthResponse>('/api/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setAuthToken(response.token);
  window.localStorage.setItem('auth_user', JSON.stringify(response.user));
  notifyAuthUpdated();
  return response;
}

export function logout(): void {
  clearAuthToken();
  window.localStorage.removeItem('auth_user');
  notifyAuthUpdated();
}
