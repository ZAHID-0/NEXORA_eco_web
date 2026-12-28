import { ApiError } from './api';

export type UserNotification = {
  id: number;
  message: string;
  kind: 'success' | 'error';
};

const EVENT_NAME = 'nexora:user-notification';

export function notifyUser(message: string, kind: UserNotification['kind'] = 'error'): void {
  window.dispatchEvent(new CustomEvent<UserNotification>(EVENT_NAME, {
    detail: { id: Date.now() + Math.random(), message, kind },
  }));
}

export function notifyRequestError(error: unknown, fallback: string): void {
  notifyUser(error instanceof ApiError ? error.message : fallback);
}

export function notificationEventName(): string {
  return EVENT_NAME;
}
