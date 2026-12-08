import Link from 'next/link';
import ThemeToggle from './ThemeToggle';
import LogoutButton from './LogoutButton';
import LanguageToggle from './LanguageToggle';
import { t, type Language } from '../lib/i18n';
import { getCurrentUser } from '../lib/authSession.server';

export default async function Toolbar({ language }: { language: Language }) {
  const user = await getCurrentUser();
  const rawUsername: unknown = user?.username;
  const rawEmail: unknown = user?.email;
  const username =
    typeof rawUsername === 'string' && rawUsername.trim()
      ? rawUsername
      : typeof rawEmail === 'string'
        ? rawEmail.split('@')[0]
        : '';
  const initial = Array.from(username)[0]?.toUpperCase() ?? '?';

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur">
      <div className="container flex min-h-14 flex-wrap items-center justify-between gap-3 py-2">
        <nav className="flex items-center gap-3" aria-label="Main navigation">
          <Link href="/" className="font-bold text-lg">ChordBook</Link>
          <Link href="/songs" className="text-sm hover:underline">{t(language, 'songs')}</Link>
        </nav>
        <div className="flex items-center gap-2">
          <LanguageToggle language={language} />
          <ThemeToggle language={language} />
          {user ? (
            <>
              <Link href="/my-songs" className="hidden text-sm hover:underline sm:inline">
                {t(language, 'mySongs')}
              </Link>
              <Link
                href="/editor/new"
                className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                + {t(language, 'addSong')}
              </Link>
              <span className="flex items-center gap-2" title={username}>
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100"
                >
                  {initial}
                </span>
                <span className="hidden max-w-28 truncate text-sm sm:inline">{username}</span>
              </span>
              <LogoutButton language={language} />
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-lg border px-3 py-2 text-sm">
                {t(language, 'signIn')}
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                {t(language, 'register')}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
