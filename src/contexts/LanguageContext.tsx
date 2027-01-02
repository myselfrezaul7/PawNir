"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { en, type TranslationDict } from "@/i18n/en";

export type Locale = "en" | "bn";

interface LanguageContextValue {
  locale: Locale;
  t: TranslationDict;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  t: en,
  setLocale: () => {},
  toggleLocale: () => {},
});

const STORAGE_KEY = "pawnir-locale";
let cachedBnDict: TranslationDict | null = null;
let bnLoadPromise: Promise<TranslationDict> | null = null;

function loadBnDict(): Promise<TranslationDict> {
  if (cachedBnDict) return Promise.resolve(cachedBnDict);
  if (!bnLoadPromise) {
    bnLoadPromise = import("@/i18n/bn")
      .then((mod) => {
        cachedBnDict = mod.bn;
        return mod.bn;
      })
      .catch((err) => {
        bnLoadPromise = null;
        throw err;
      });
  }
  return bnLoadPromise;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [bnDict, setBnDict] = useState<TranslationDict | null>(() => cachedBnDict);

  useEffect(() => {
    let cancelled = false;
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "bn") {
        void loadBnDict()
          .then((dict) => {
            if (cancelled) return;
            setBnDict(dict);
            setLocaleState("bn");
            document.documentElement.lang = "bn";
          })
          .catch(() => {});
      }
    } catch {
      // Ignore storage errors in private browsing
    }
    return () => {
      cancelled = true;
    };
  }, []);

  const setLocale = useCallback((next: Locale) => {
    if (next === "en") {
      setLocaleState("en");
      try {
        window.localStorage.setItem(STORAGE_KEY, "en");
        document.documentElement.lang = "en";
      } catch {
        // Ignore storage errors
      }
      return;
    }

    if (cachedBnDict) {
      setBnDict(cachedBnDict);
      setLocaleState("bn");
      try {
        window.localStorage.setItem(STORAGE_KEY, "bn");
        document.documentElement.lang = "bn";
      } catch {
        // Ignore storage errors
      }
      return;
    }

    void loadBnDict()
      .then((dict) => {
        setBnDict(dict);
        setLocaleState("bn");
        try {
          window.localStorage.setItem(STORAGE_KEY, "bn");
          document.documentElement.lang = "bn";
        } catch {
          // Ignore storage errors
        }
      })
      .catch(() => {});
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "en" ? "bn" : "en");
  }, [locale, setLocale]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      t: locale === "bn" && bnDict ? bnDict : en,
      setLocale,
      toggleLocale,
    }),
    [locale, bnDict, setLocale, toggleLocale],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
