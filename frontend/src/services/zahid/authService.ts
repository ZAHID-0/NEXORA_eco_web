import type { ZahidAuthResponse, ZahidUser } from '../../types/zahid';
import { apiRequest, clearAuthToken, getAuthToken, notifyAuthUpdated, setAuthToken, USER_KEY } from './api';

export function isDemoUser(_user: ZahidUser | null | undefined): boolean {
  void _user;
  return false;
}

export function getStoredUser(): ZahidUser | null {
  if (!getAuthToken()) return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ZahidUser;
  } catch {
    return null;
  }
}

export function setStoredUser(user: ZahidUser): void {
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  notifyAuthUpdated();
}

let currentUserRequest: Promise<ZahidUser> | null = null;

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: 'shopper' | 'seller';
}): Promise<ZahidAuthResponse> {
  const data = await apiRequest<ZahidAuthResponse>('/api/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setAuthToken(data.token);
  setStoredUser(data.user);
  return data;
}

export async function loginUser(email: string, password: string): Promise<ZahidAuthResponse> {
  const data = await apiRequest<ZahidAuthResponse>('/api/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setAuthToken(data.token);
  setStoredUser(data.user);
  return data;
}

export async function logoutUser(): Promise<void> {
  try {
    if (getAuthToken()) {
      await apiRequest<{ message: string }>('/api/logout', { method: 'POST' });
    }
  } finally {
    clearAuthToken();
  }
}

export async function getMe(): Promise<ZahidUser> {
  if (!currentUserRequest) {
    currentUserRequest = apiRequest<ZahidUser>('/api/me')
      .then((user) => {
        setStoredUser(user);
        return user;
      })
      .finally(() => {
        currentUserRequest = null;
      });
  }
  return currentUserRequest;
}

export async function updateMe(payload: {
  name: string;
  email: string;
  phone?: string | null;
  avatar_url?: string | null;
}): Promise<ZahidUser> {
  const user = await apiRequest<ZahidUser>('/api/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  setStoredUser(user);
  return user;
}
