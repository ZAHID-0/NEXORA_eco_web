const API_URL = ((import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8000').replace(/\/$/, '');
export const TOKEN_KEY = 'auth_token';
export const USER_KEY = 'auth_user';
export const AUTH_CHANGE_EVENT = 'nexora-auth-change';

function notifyAuthChange(): void {
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function getAuthToken(): string | null {
  return window.localStorage.getItem(TOKEN_KEY) ?? window.localStorage.getItem('token');
}

export function setAuthToken(token: string): void {
  window.localStorage.setItem(TOKEN_KEY, token);
  notifyAuthChange();
}

export function clearAuthToken(): void {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem('token');
  window.localStorage.removeItem(USER_KEY);
  notifyAuthChange();
}

export function notifyAuthUpdated(): void {
  notifyAuthChange();
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const errorData = (await response.json()) as {
        message?: string;
        errorMsg?: string;
        errors?: Record<string, string[]>;
      };
      message = errorData.message
        ?? errorData.errorMsg
        ?? Object.values(errorData.errors ?? {}).flat()[0]
        ?? message;
    } catch {
      // Keep fallback status message.
    }
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}
