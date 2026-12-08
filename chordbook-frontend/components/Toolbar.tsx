import Link from 'next/link';
import ThemeToggle from './ThemeToggle';
import LogoutButton from './LogoutButton';
import LanguageToggle from './LanguageToggle';
import { t, type Language } from '../lib/i18n';

export default function Toolbar({ language }: { language: Language }) {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur">
      <div className="container flex items-center justify-between h-14">
        <div className="flex items-center gap-3">
          <Link href="/" className="font-bold text-lg">ChordBook</Link>
          <Link href="/songs" className="text-sm hover:underline">{t(language, 'songs')}</Link>
          <Link href="/editor/new" className="text-sm hover:underline">{t(language, 'addSong')}</Link>
          <Link href="/me" className="text-sm hover:underline">{t(language, 'mySongs')}</Link>
        </div>
        <div className="flex items-center gap-2">
          <LanguageToggle language={language} />
          <ThemeToggle language={language} />
          <LogoutButton language={language} />
        </div>
      </div>
    </header>
  );
}
