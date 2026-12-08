'use client';

import { useRouter } from 'next/navigation';
import { normalizeLanguage, t, type Language } from '../lib/i18n';

export default function LanguageToggle({ language }: { language: Language }) {
  const router = useRouter();
  const nextLanguage = language === 'uk' ? 'en' : 'uk';

  function toggleLanguage() {
    document.cookie = `lang=${nextLanguage}; Path=/; Max-Age=31536000; SameSite=Lax${
      window.location.protocol === 'https:' ? '; Secure' : ''
    }`;
    document.documentElement.lang = nextLanguage;
    window.dispatchEvent(new Event('chordbook-language-change'));
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={t(language, 'switchLanguage')}
      className="px-3 py-2 border rounded-md text-sm"
    >
      {nextLanguage.toUpperCase()}
    </button>
  );
}
