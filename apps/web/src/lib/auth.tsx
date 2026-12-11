'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { api } from '@healthians/ui';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role?: 'USER' | 'PROVIDER' | 'ADMIN';
  phone?: string;
  gender?: string;
  dateOfBirth?: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  gender?: string;
  dateOfBirth?: string;
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: RegisterData) => Promise<User>;
  logout: () => Promise<void>;
  updateUser: (data: Partial<User>) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const persistSession = useCallback(
    (nextUser: User, accessToken?: string, refreshToken?: string) => {
      setUser(nextUser);
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_user', JSON.stringify(nextUser));
        if (accessToken) localStorage.setItem('auth_token', accessToken);
        if (refreshToken) localStorage.setItem('auth_refresh_token', refreshToken);
      }
    },
    [],
  );

  const clearSession = useCallback(() => {
    setUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_refresh_token');
      localStorage.removeItem('auth_user');
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (typeof window === 'undefined') return;
    const token = localStorage.getItem('auth_token');
    if (!token) {
      clearSession();
      setIsLoading(false);
      return;
    }

    try {
      const me = await api.getMe();
      setUser(me);
      localStorage.setItem('auth_user', JSON.stringify(me));
    } catch {
      clearSession();
    } finally {
      setIsLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const storedUser = localStorage.getItem('auth_user');
    const token = localStorage.getItem('auth_token');
    if (storedUser && token) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        clearSession();
      }
      refreshUser();
    } else {
      clearSession();
      setIsLoading(false);
    }
  }, [clearSession, refreshUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api.login({ email, password });
      persistSession(res.user, res.accessToken, res.refreshToken);
      return res.user as User;
    },
    [persistSession],
  );

  const register = useCallback(
    async (data: RegisterData) => {
      const res = await api.register(data);
      persistSession(res.user, res.accessToken, res.refreshToken);
      return res.user as User;
    },
    [persistSession],
  );

  const logout = useCallback(async () => {
    const refreshToken =
      typeof window !== 'undefined' ? localStorage.getItem('auth_refresh_token') || undefined : undefined;
    try {
      if (refreshToken) await api.logout(refreshToken);
    } catch {
      // Clear local session regardless of network errors
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const updateUser = useCallback((data: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...data };
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_user', JSON.stringify(updated));
      }
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateUser,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    return {
      user: null,
      isLoading: false,
      isAuthenticated: false,
      login: async () => {
        throw new Error('AuthProvider not mounted');
      },
      register: async () => {
        throw new Error('AuthProvider not mounted');
      },
      logout: async () => {},
      updateUser: () => {},
      refreshUser: async () => {},
    } as AuthContextValue;
  }
  return ctx;
}
