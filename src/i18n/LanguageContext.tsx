import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  AppLanguage,
  DEFAULT_LANGUAGE,
  getLanguageMeta,
  isValidAppLanguage,
  LanguageMeta,
} from './languages';
import { ar } from './translations/ar';
import { de, es, fr, idLang } from './translations/deFrIdEs';
import { en } from './translations/en';
import { ru } from './translations/ru';
import { tr, TranslationDict } from './translations/tr';
import { az, bs, ur, uz } from './translations/urAzBsUz';

const STORAGE_KEY = 'mihrab_language';

const DICTIONARIES: Record<AppLanguage, TranslationDict> = {
  tr,
  en,
  ar,
  ru,
  de,
  fr,
  id: idLang,
  ur,
  az,
  bs,
  es,
  uz,
};

function readInitialLanguage(): AppLanguage {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (isValidAppLanguage(raw)) return raw;
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_LANGUAGE;
}

function getNestedValue(obj: unknown, path: string): unknown {
  const parts = path.split('.');
  let cur: unknown = obj;
  for (const part of parts) {
    if (cur && typeof cur === 'object' && part in cur) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return cur;
}

export interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (next: AppLanguage) => void;
  meta: LanguageMeta;
  dir: 'ltr' | 'rtl';
  bcp47: string;
  isRtl: boolean;
  dict: TranslationDict;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>(readInitialLanguage);

  const setLang = useCallback((next: AppLanguage) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const meta = useMemo(() => getLanguageMeta(lang), [lang]);
  const dict = DICTIONARIES[lang] ?? tr;

  // Apply lang & dir attributes cleanly on <html>
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = meta.code;
      document.documentElement.dir = meta.dir;
    }
  }, [meta]);

  // Synchronize across browser tabs / desktop mini widget window
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && isValidAppLanguage(e.newValue)) {
        setLangState(e.newValue);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const raw =
        getNestedValue(dict, key) ??
        getNestedValue(en, key) ??
        getNestedValue(tr, key);
      let str = typeof raw === 'string' ? raw : key;
      if (params) {
        for (const [pKey, pVal] of Object.entries(params)) {
          str = str.replace(new RegExp(`\\{${pKey}\\}`, 'g'), String(pVal));
        }
      }
      return str;
    },
    [dict]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      meta,
      dir: meta.dir,
      bcp47: meta.bcp47,
      isRtl: meta.dir === 'rtl',
      dict,
      t,
    }),
    [lang, setLang, meta, dict, t]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
