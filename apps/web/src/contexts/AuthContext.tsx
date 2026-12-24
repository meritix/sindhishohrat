import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { UserProfile, AuthTokens } from '@ss/shared';
import { api } from '../lib/api';

interface AuthState {
  user: UserProfile | null;
  loading: boolean;
}

interface AuthContextValue extends AuthState {
  accessToken: string | null;
  login: (tokens: AuthTokens) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Start loading:false immediately when there's no token — no network call needed.
  // Start loading:true only when a token exists and we need to verify it.
  const [state, setState] = useState<AuthState>(() => ({
    user: null,
    loading: !!sessionStorage.getItem('accessToken'),
  }));
  const [accessToken, setAccessToken] = useState<string | null>(() => sessionStorage.getItem('accessToken'));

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
    setAccessToken(tokens.accessToken);
    setState({ user: tokens.user, loading: false });
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      await api.post('/auth/logout', { refreshToken }).catch(() => {});
    }
    sessionStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setAccessToken(null);
    setState({ user: null, loading: false });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, accessToken, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
