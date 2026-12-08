'use client';

import { useEffect, useState } from 'react';
import { normalizeLanguage, type Language } from './i18n';

export function useLanguage(): Language {
  const [language, setLanguage] = useState<Language>('uk');

  useEffect(() => {
    const syncLanguage = () => {
      setLanguage(normalizeLanguage(document.documentElement.lang));
    };

    syncLanguage();
    window.addEventListener('chordbook-language-change', syncLanguage);
    return () => window.removeEventListener('chordbook-language-change', syncLanguage);
  }, []);

  return language;
}
