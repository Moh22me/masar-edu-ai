"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { MESSAGES, type Locale, type Messages } from "./messages";
import { translateText } from "./arText";

const LOCALE_STORAGE_KEY = "masar_edu_locale";

const listeners = new Set<() => void>();
let cachedLocale: Locale = "en";

function readStoredLocale(): Locale {
  if (typeof window === "undefined") {
    return "en";
  }
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (raw === "ar" || raw === "en") {
      cachedLocale = raw;
      return raw;
    }
    return cachedLocale;
  } catch {
    return cachedLocale;
  }
}

function writeStoredLocale(next: Locale): void {
  cachedLocale = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }
  listeners.forEach((listener) => listener());
}

function subscribeLocale(callback: () => void): () => void {
  listeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === LOCALE_STORAGE_KEY) {
      callback();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function getServerLocale(): Locale {
  return "en";
}

export interface LanguageContextValue {
  readonly tr: (text: string) => string;
  readonly locale: Locale;
  readonly dir: "ltr" | "rtl";
  readonly isRtl: boolean;
  readonly setLocale: (locale: Locale) => void;
  readonly toggleLocale: () => void;
  readonly t: Messages;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export interface LanguageProviderProps {
  readonly children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const locale = useSyncExternalStore(
    subscribeLocale,
    readStoredLocale,
    getServerLocale,
  );

  const dir: "ltr" | "rtl" = locale === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  const setLocale = useCallback((next: Locale) => {
    writeStoredLocale(next);
  }, []);

  const toggleLocale = useCallback(() => {
    writeStoredLocale(readStoredLocale() === "en" ? "ar" : "en");
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      tr: (text: string) => translateText(locale, text),
      locale,
      dir,
      isRtl: locale === "ar",
      setLocale,
      toggleLocale,
      t: MESSAGES[locale],
    }),
    [locale, dir, setLocale, toggleLocale],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider.");
  }
  return context;
}
