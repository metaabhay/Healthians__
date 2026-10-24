'use client';

import { useState, useEffect, useCallback, ReactNode } from 'react';

type Theme = 'light' | 'dark' | 'system';

interface ThemeState {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
}

interface ThemeActions {
  setTheme: (theme: Theme) => void;
}

let themeState: ThemeState = {
  theme: 'system',
  resolvedTheme: 'light',
};

let themeActions: ThemeActions | null = null;

export function initializeTheme() {
  if (typeof window !== 'undefined' && !themeActions) {
    const stored = localStorage.getItem('theme') as Theme | null;
    if (stored) {
      themeState = { theme: stored, resolvedTheme: 'light' };
    }

    const resolveTheme = (theme: Theme) => {
      let resolved: 'light' | 'dark' = 'light';
      if (theme === 'system') {
        resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      } else {
        resolved = theme;
      }
      return resolved;
    };

    themeActions = {
      setTheme: (theme: Theme) => {
        themeState = { theme, resolvedTheme: resolveTheme(theme) };
        localStorage.setItem('theme', theme);
        const root = document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(themeState.resolvedTheme);
      },
    };

    // Initialize resolved theme
    themeState.resolvedTheme = resolveTheme(themeState.theme);
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(themeState.resolvedTheme);

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (themeState.theme === 'system') {
        const resolved = mediaQuery.matches ? 'dark' : 'light';
        themeState = { ...themeState, resolvedTheme: resolved };
        const root = document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(resolved);
      }
    };
    mediaQuery.addEventListener('change', handleChange);
  }
}

// Initialize on module load (client-side only)
if (typeof window !== 'undefined') {
  initializeTheme();
}

export function useThemeState() {
  const [state, setState] = useState<ThemeState>(themeState);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const checkTheme = () => {
        setState(themeState);
      };
      checkTheme();
    };
  }, []);

  return state;
}

export function useThemeActions() {
  if (!themeActions && typeof window !== 'undefined') {
    initializeTheme();
  }
  return themeActions;
}

export function useTheme() {
  const state = useThemeState();
  const actions = useThemeActions();
  return { ...state, ...actions };
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}