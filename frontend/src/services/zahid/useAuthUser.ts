import { useEffect, useState } from 'react';
import type { ZahidUser } from '../../types/zahid';
import { AUTH_CHANGE_EVENT, getAuthToken } from './api';
import { getMe, getStoredUser, isDemoUser } from './authService';

export function useAuthUser() {
  const [user, setUser] = useState<ZahidUser | null>(() => getStoredUser());
  const [loading, setLoading] = useState<boolean>(() => Boolean(getAuthToken() && !getStoredUser()));

  useEffect(() => {
    let active = true;

    async function syncFromServer() {
      const token = getAuthToken();
      if (!token) {
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      try {
        const me = await getMe();
        if (active) setUser(me);
      } catch (error) {
        if (active && !getAuthToken()) setUser(null);
        if (import.meta.env.DEV) console.error('Unable to refresh the authenticated user.', error);
      } finally {
        if (active) setLoading(false);
      }
    }

    function handleAuthChange() {
      setUser(getStoredUser());
    }

    void syncFromServer();
    window.addEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
    return () => {
      active = false;
      window.removeEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
    };
  }, []);

  return {
    user,
    loading,
    isDemo: isDemoUser(user),
    setUser,
  };
}
