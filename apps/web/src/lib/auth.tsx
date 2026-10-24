'use client';

import { useState, useEffect, useCallback, ReactNode } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role?: 'USER' | 'PROVIDER' | 'ADMIN';
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

interface AuthActions {
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  gender?: string;
  dateOfBirth?: string;
}

// Simple state management without React Context
let authState: AuthState = {
  user: null,
  isLoading: true,
  isAuthenticated: false,
};

let authActions: AuthActions | null = null;

export function initializeAuth() {
  if (typeof window !== 'undefined' && !authActions) {
    const stored = localStorage.getItem('auth_user');
    if (stored) {
      try {
        const user = JSON.parse(stored);
        authState = { user, isLoading: false, isAuthenticated: true };
      } catch {
        localStorage.removeItem('auth_user');
        authState = { user: null, isLoading: false, isAuthenticated: false };
      }
    } else {
      authState = { user: null, isLoading: false, isAuthenticated: false };
    }

    authActions = {
      login: async (email: string, password: string) => {
        authState = { ...authState, isLoading: true };
        await new Promise((r) => setTimeout(r, 1000));
        const mockUser: User = { id: '1', name: 'Priya Sharma', email, avatar: undefined, role: 'USER' };
        authState = { user: mockUser, isLoading: false, isAuthenticated: true };
        localStorage.setItem('auth_user', JSON.stringify(mockUser));
      },
      register: async (data: RegisterData) => {
        authState = { ...authState, isLoading: true };
        await new Promise((r) => setTimeout(r, 1000));
        const mockUser: User = { id: '1', name: data.name, email: data.email, avatar: undefined, role: 'USER' };
        authState = { user: mockUser, isLoading: false, isAuthenticated: true };
        localStorage.setItem('auth_user', JSON.stringify(mockUser));
      },
      logout: () => {
        authState = { user: null, isLoading: false, isAuthenticated: false };
        localStorage.removeItem('auth_user');
      },
      updateUser: (data: Partial<User>) => {
        if (authState.user) {
          authState = { ...authState, user: { ...authState.user, ...data } };
          localStorage.setItem('auth_user', JSON.stringify(authState.user));
        }
      },
    };
  }
}

// Initialize on module load (client-side only)
if (typeof window !== 'undefined') {
  initializeAuth();
}

// React hooks to access auth state
export function useAuthState() {
  const [state, setState] = useState<AuthState>(authState);

  useEffect(() => {
    const checkAuth = () => {
      if (typeof window !== 'undefined') {
        initializeAuth();
        setState(authState);
      }
    };
    checkAuth();
  }, []);

  return state;
}

export function useAuthActions() {
  if (!authActions && typeof window !== 'undefined') {
    initializeAuth();
  }
  return authActions;
}

export function useAuth() {
  const state = useAuthState();
  const actions = useAuthActions();
  return { ...state, ...actions };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // This is a no-op provider for compatibility
  return <>{children}</>;
}