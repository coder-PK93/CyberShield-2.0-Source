import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_LANGUAGE,
  LanguageCode,
  resolveLanguage,
  SUPPORTED_LANGUAGES,
  Translations,
} from '@/src/i18n/types';
import { en } from '@/src/i18n/translations/en';
import { hi } from '@/src/i18n/translations/hi';
import { kn } from '@/src/i18n/translations/kn';
import { ta } from '@/src/i18n/translations/ta';
import { te } from '@/src/i18n/translations/te';
import { mr } from '@/src/i18n/translations/mr';

const LANGUAGE_STORAGE_KEY = 'cybershield_language_v2';

export const TRANSLATION_MAP: Record<LanguageCode, Translations> = {
  en,
  hi,
  kn,
  ta,
  te,
  mr,
};

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: DEFAULT_LANGUAGE,
  setLanguage: () => {},
  t: en,
});

function readStoredLanguage(): LanguageCode {
  try {
    return resolveLanguage(localStorage.getItem(LANGUAGE_STORAGE_KEY));
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(() => readStoredLanguage());

  useEffect(() => {
    const meta = SUPPORTED_LANGUAGES.find((item) => item.code === language);
    document.documentElement.lang = meta?.htmlLang || DEFAULT_LANGUAGE;
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage write errors cleanly
    }
  }, [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage: (next) => setLanguageState(resolveLanguage(next)),
      t: TRANSLATION_MAP[language],
    }),
    [language]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
