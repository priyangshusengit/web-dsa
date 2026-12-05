import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { LANGUAGES } from '../data/languages';
import type { LanguageId } from '../data/types';

interface LanguageContextValue {
  language: LanguageId;
  setLanguage: (language: LanguageId) => void;
}

const STORAGE_KEY = 'codelearn-language';
const LanguageContext = createContext<LanguageContextValue | null>(null);

function isLanguageId(value: string): value is LanguageId {
  return LANGUAGES.some((language) => language.id === value);
}

function readInitialLanguage(): LanguageId {
  if (typeof window === 'undefined') return 'python';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && isLanguageId(stored)) return stored;
  } catch {
    // Ignore storage failures.
  }
  return 'python';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageId>(readInitialLanguage);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Ignore storage failures.
    }
  }, [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({ language, setLanguage: setLanguageState }),
    [language],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside a LanguageProvider');
  return context;
}
