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
  kind: 'network' | 'http' | 'invalid-response';

  constructor(
    status: number,
    message: string,
    errors: Record<string, string[]> = {},
    kind: ApiError['kind'] = 'http',
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
    this.kind = kind;
  }

  get fieldErrors(): Record<string, string> {
    return Object.fromEntries(
      Object.entries(this.errors).map(([field, messages]) => [field, messages[0] ?? 'Invalid value.']),
    );
  }
}

function statusMessage(status: number): string {
  if (status === 401) return 'Your session has expired. Please sign in again.';
  if (status === 403) return 'You do not have permission to perform this action.';
  if (status === 404) return 'The requested information was not found.';
  if (status === 409) return 'This item already exists or conflicts with another action.';
  if (status >= 500) return 'The service is temporarily unavailable. Please try again later.';
  return 'The request could not be completed.';
}

function isSafeUserMessage(message: unknown): message is string {
  return typeof message === 'string'
    && message.trim().length > 0
    && !/sql|exception|stack trace|\.php\b|vendor\/|line \d+/i.test(message);
}

function readValidationErrors(value: unknown): Record<string, string[]> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};

  return Object.fromEntries(
    Object.entries(value).flatMap(([field, messages]) => {
      if (!Array.isArray(messages)) return [];
      const safeMessages = messages.filter(isSafeUserMessage);
      return safeMessages.length > 0 ? [[field, safeMessages]] : [];
    }),
  );
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch (error) {
    if (import.meta.env.DEV) console.error('NEXORA request failed before receiving a response.', error);
    throw new ApiError(0, 'Unable to reach NEXORA. Check your connection and try again.', {}, 'network');
  }

  if (response.status === 401) {
    clearAuthToken();
  }

  let responseText: string;
  try {
    responseText = await response.text();
  } catch (error) {
    if (import.meta.env.DEV) console.error('Unable to read the NEXORA response.', error);
    throw new ApiError(0, 'Unable to receive a complete response from NEXORA. Please try again.', {}, 'network');
  }
  let data: unknown;
  if (responseText) {
    try {
      data = JSON.parse(responseText) as unknown;
    } catch (error) {
      if (import.meta.env.DEV) console.error('NEXORA returned a non-JSON response.', error);
      if (response.ok) {
        throw new ApiError(0, 'NEXORA returned an unexpected response. Please try again.', {}, 'invalid-response');
      }
    }
  }

  if (!response.ok) {
    const errorData = data && typeof data === 'object'
      ? data as { message?: unknown; errorMsg?: unknown; errors?: unknown }
      : {};
    const errors = readValidationErrors(errorData.errors);
    const fieldMessage = Object.values(errors).flat()[0];
    const businessMessage = response.status < 500
      ? (isSafeUserMessage(errorData.errorMsg) ? errorData.errorMsg : undefined)
        ?? (isSafeUserMessage(errorData.message) ? errorData.message : undefined)
      : undefined;

    throw new ApiError(
      response.status,
      fieldMessage ?? businessMessage ?? statusMessage(response.status),
      errors,
    );
  }

  if (response.status === 204 || !responseText) return undefined as T;
  return data as T;
}
