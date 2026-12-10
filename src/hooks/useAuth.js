import { useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  const refreshSession = useCallback(async () => {
    setChecking(true);
    try {
      const session = await authApi.getSession();
      if (session?.authenticated) {
        setUser({
          username: session.username,
          expiresAt: session.expiresAt,
          mode: session.mode || 'production',
          usingDefaultCredentials: Boolean(session.usingDefaultCredentials),
        });
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const login = useCallback(async ({ username, password }) => {
    const res = await authApi.login({ username, password });
    setUser({
      username: res.username,
      expiresAt: res.expiresAt,
      mode: res.mode || 'production',
      usingDefaultCredentials: Boolean(res.usingDefaultCredentials),
    });
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
    }
  }, []);

  return {
    user,
    isAuthenticated: Boolean(user),
    checking,
    login,
    logout,
    refreshSession,
  };
}
