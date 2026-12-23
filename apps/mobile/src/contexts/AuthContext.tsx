import React, { createContext, useContext, useState, useCallback } from 'react';
import type { UserProfile, AuthTokens } from '@ss/shared';
import { api, setAccessToken } from '../lib/api';

interface AuthState {
  user: UserProfile | null;
}

interface AuthContextValue extends AuthState {
  accessToken: string | null;
  login: (tokens: AuthTokens) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [accessToken, setToken] = useState<string | null>(null);

  const login = useCallback((tokens: AuthTokens) => {
    setAccessToken(tokens.accessToken);
    setToken(tokens.accessToken);
    setUser(tokens.user);
  }, []);

  const logout = useCallback(async () => {
    await api.post('/auth/logout', {}).catch(() => {});
    setAccessToken(null);
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, accessToken, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
