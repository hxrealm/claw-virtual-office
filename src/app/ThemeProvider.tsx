'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import type { OfficeTheme, OfficeStyle } from '@/components/Office3D/officeTheme';

export type AppTheme = 'light' | 'dark';
export type ThemePreference = AppTheme | 'system';
export type OfficeThemeMode = OfficeTheme;

interface ThemeContextValue {
  theme: AppTheme;
  preference: ThemePreference;
  setPreference: (t: ThemePreference) => void;
  officeTheme: OfficeThemeMode;
  officeStyle: OfficeStyle;
  setOfficeStyle: (s: OfficeStyle) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = 'feicontrol-theme';
const STYLE_STORAGE_KEY = 'feicontrol-office-style';

function getSystemTheme(): AppTheme {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function resolveTheme(pref: ThemePreference): AppTheme {
  return pref === 'system' ? getSystemTheme() : pref;
}

function combineOfficeTheme(appTheme: AppTheme, style: OfficeStyle): OfficeTheme {
  const dark = appTheme === 'dark';
  switch (style) {
    case 'trendy': return dark ? 'trendy-night' : 'trendy-day';
    case 'business': return dark ? 'business-night' : 'business-day';
    default: return dark ? 'night' : 'day';
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(() => {
    if (typeof window === 'undefined') return 'system';
    const cookieMatch = document.cookie.match(/(?:^|;\s*)feicontrol-theme=([^;]*)/);
    if (cookieMatch) {
      const cv = cookieMatch[1];
      if (cv === 'light' || cv === 'dark' || cv === 'system') return cv;
    }
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
    return 'system';
  });
  const [resolved, setResolved] = useState<AppTheme>(() => {
    if (typeof window === 'undefined') return 'dark';
    const domTheme = document.documentElement.getAttribute('data-theme');
    if (domTheme === 'light' || domTheme === 'dark') return domTheme;
    return getSystemTheme();
  });
  const [mounted, setMounted] = useState(false);

  // Office style preference — persisted in localStorage, defaults to modern
  const [officeStyle, setOfficeStyleState] = useState<OfficeStyle>(() => {
    if (typeof window === 'undefined') return 'modern';
    try {
      const stored = localStorage.getItem(STYLE_STORAGE_KEY);
      if (stored === 'modern' || stored === 'trendy' || stored === 'business') return stored;
    } catch { /* localStorage unavailable */ }
    return 'modern';
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-style', officeStyle);
    if (preference !== 'system') {
      localStorage.setItem(STORAGE_KEY, preference);
      document.cookie = `feicontrol-theme=${preference};path=/;max-age=31536000;SameSite=Lax`;
    } else {
      localStorage.removeItem(STORAGE_KEY);
      document.cookie = 'feicontrol-theme=;path=/;max-age=0;SameSite=Lax';
    }
  }, [resolved, preference, officeStyle, mounted]);

  // Listen for system theme changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const handler = (e: MediaQueryListEvent) => {
      if (preference === 'system') {
        setResolved(e.matches ? 'light' : 'dark');
      }
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [preference]);

  const setPreference = useCallback((t: ThemePreference) => {
    setPreferenceState(t);
    setResolved(resolveTheme(t));
  }, []);

  const setOfficeStyle = useCallback((s: OfficeStyle) => {
    setOfficeStyleState(s);
    try {
      localStorage.setItem(STYLE_STORAGE_KEY, s);
      document.cookie = `feicontrol-office-style=${s};path=/;max-age=31536000;SameSite=Lax`;
    } catch { /* ignore */ }
  }, []);

  const officeTheme = combineOfficeTheme(resolved, officeStyle);

  const ctx = useMemo<ThemeContextValue>(
    () => ({ theme: resolved, preference, setPreference, officeTheme, officeStyle, setOfficeStyle }),
    [resolved, preference, setPreference, officeTheme, officeStyle, setOfficeStyle]
  );

  return (
    <ThemeContext.Provider value={ctx}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
