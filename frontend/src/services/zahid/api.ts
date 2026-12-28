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

export class ApiError extends Error {
  status: number;
  errors: Record<string, string[]>;

  constructor(status: number, message: string, errors: Record<string, string[]> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }

  get fieldErrors(): Record<string, string> {
    return Object.fromEntries(
      Object.entries(this.errors).map(([field, messages]) => [field, messages[0] ?? 'Invalid value.']),
    );
  }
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
    let message = 'The request could not be completed.';
    let errors: Record<string, string[]> = {};
    try {
      const errorData = (await response.json()) as {
        message?: string;
        errorMsg?: string;
        errors?: Record<string, string[]>;
      };
      errors = errorData.errors ?? {};
      const validationMessage = Object.values(errors).flat()[0];
      message = validationMessage
        ?? errorData.errorMsg
        ?? (errorData.message && !/sql|exception|stack trace/i.test(errorData.message)
          ? errorData.message
          : 'The request could not be completed.');
    } catch {
      if (response.status === 401) message = 'Please sign in again.';
      else if (response.status === 403) message = 'You do not have permission to perform this action.';
      else if (response.status === 404) message = 'The requested information was not found.';
      else if (response.status === 409) message = 'This item already exists or conflicts with another action.';
      else if (response.status >= 500) message = 'The server is temporarily unavailable. Please try again.';
    }

    if (response.status === 401) {
      clearAuthToken();
    }

    throw new ApiError(response.status, message, errors);
  }

  return response.json() as Promise<T>;
}
