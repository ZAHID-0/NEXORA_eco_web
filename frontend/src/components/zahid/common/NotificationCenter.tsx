import { useEffect, useState } from 'react';
import { notificationEventName, type UserNotification } from '../../../services/zahid/notifications';

export default function NotificationCenter() {
  const [notification, setNotification] = useState<UserNotification | null>(null);

  useEffect(() => {
    const handleNotification = (event: Event) => {
      setNotification((event as CustomEvent<UserNotification>).detail);
    };

    window.addEventListener(notificationEventName(), handleNotification);
    return () => window.removeEventListener(notificationEventName(), handleNotification);
  }, []);

  useEffect(() => {
    if (!notification) return undefined;
    const timeout = window.setTimeout(() => setNotification(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [notification]);

  if (!notification) return null;

  return (
    <div
      role={notification.kind === 'error' ? 'alert' : 'status'}
      aria-live={notification.kind === 'error' ? 'assertive' : 'polite'}
      className={`fixed right-4 top-4 z-[100] max-w-sm rounded-xl px-4 py-3 text-sm text-white shadow-lg ${
        notification.kind === 'error' ? 'bg-rose-700' : 'bg-emerald-700'
      }`}
    >
      {notification.message}
    </div>
  );
}
