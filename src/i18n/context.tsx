"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { type Language, type TranslationMap, getTranslations } from "./translations";

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  locale: string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = "feicontrol-language";

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  try {
    // Prefer cookie (what the server used for SSR) to avoid hydration mismatch
    const cookieMatch = document.cookie.match(/(?:^|;\s*)feicontrol-language=([^;]*)/);
    if (cookieMatch && (cookieMatch[1] === 'zh' || cookieMatch[1] === 'en')) {
      return cookieMatch[1];
    }
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'zh' || stored === 'en') return stored;
  } catch {}
  return 'en';
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Update <html lang> attribute when language changes
  useEffect(() => {
    if (mounted) {
      document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    }
  }, [language, mounted]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEY, lang);
    document.cookie = `feicontrol-language=${lang};path=/;max-age=31536000;SameSite=Lax`;
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => {
      const next = prev === "en" ? "zh" : "en";
      localStorage.setItem(STORAGE_KEY, next);
      document.cookie = `feicontrol-language=${next};path=/;max-age=31536000;SameSite=Lax`;
      return next;
    });
  }, []);

  // Translation lookup function
  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const translations: TranslationMap = getTranslations(language);
      let value = translations[key];
      if (value === undefined) {
        // Fallback to English if key missing in current language
        value = getTranslations("en")[key] ?? key;
      }
      // Interpolation: replace {paramName}
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          value = value.replace(`{${k}}`, String(v));
        }
      }
      return value;
    },
    [language]
  );

  const locale = language === "zh" ? "zh-CN" : "en-US";

  const ctx = useMemo<LanguageContextValue>(
    () => ({ language, setLanguage, toggleLanguage, t, locale }),
    [language, setLanguage, toggleLanguage, t, locale]
  );

  // Suppress hydration mismatch by rendering nothing until mounted
  // This prevents a flash of English before the stored language loads
  return (
    <LanguageContext.Provider value={ctx}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useTranslation must be used within LanguageProvider");
  }
  return ctx;
}
