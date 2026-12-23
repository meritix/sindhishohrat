import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { UserProfile, AuthTokens } from '@ss/shared';
import { api } from '../lib/api';

interface AuthState {
  user: UserProfile | null;
  loading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (tokens: AuthTokens) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, loading: true });

  useEffect(() => {
    const token = sessionStorage.getItem('accessToken');
    if (!token) {
      setState({ user: null, loading: false });
      return;
    }
    api.get('/auth/me')
      .then((res) => setState({ user: res.data.data, loading: false }))
      .catch(() => setState({ user: null, loading: false }));
  }, []);

  const login = useCallback((tokens: AuthTokens) => {
    sessionStorage.setItem('accessToken', tokens.accessToken);
    localStorage.setItem('refreshToken', tokens.refreshToken);
    setState({ user: tokens.user, loading: false });
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      await api.post('/auth/logout', { refreshToken }).catch(() => {});
    }
    sessionStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setState({ user: null, loading: false });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
