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
    <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/85 backdrop-blur-xl dark:border-white/[0.08] dark:bg-gray-950/80">
      <div className="container grid min-h-[4.25rem] grid-cols-[auto_1fr_auto] items-center gap-4 py-2">
        <nav className="flex items-center gap-5" aria-label="Main navigation">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500 text-sm font-bold text-white">C</span>
            <span className="hidden sm:inline">ChordBook</span>
          </Link>
          <Link href="/songs" className="hidden text-sm font-medium text-gray-600 transition hover:text-gray-950 dark:text-gray-300 dark:hover:text-white sm:inline">
            {t(language, 'catalog')}
          </Link>
          {user && (
            <Link href="/my-songs" className="hidden text-sm font-medium text-gray-600 transition hover:text-gray-950 dark:text-gray-300 dark:hover:text-white lg:inline">
              {t(language, 'mySongs')}
            </Link>
          )}
        </nav>

        <form action="/songs" role="search" className="order-last col-span-3 mx-auto block w-full max-w-xl md:order-none md:col-span-1">
          <label className="sr-only" htmlFor="global-song-search">{t(language, 'quickSearch')}</label>
          <div className="relative">
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400">
              <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input id="global-song-search" name="q" placeholder={t(language, 'quickSearch')} className="w-full rounded-xl border border-transparent bg-gray-100/80 py-2 pl-9 pr-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-500/40 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 dark:bg-white/[0.06] dark:focus:bg-gray-900" />
          </div>
        </form>

        <div className="flex items-center justify-end gap-2">
          {user ? (
            <>
              <Link
                href="/editor/new"
                className="whitespace-nowrap rounded-xl bg-gray-950 px-3 py-2 text-sm font-semibold text-white transition hover:bg-gray-800 dark:bg-white dark:text-gray-950 dark:hover:bg-gray-200 sm:px-4"
              >
                <span aria-hidden="true">+</span><span className="hidden sm:inline"> {t(language, 'addSong')}</span>
              </Link>
              <details className="relative">
                <summary aria-label={t(language, 'profileMenu')} className="flex cursor-pointer list-none items-center gap-2 rounded-xl p-1.5 transition hover:bg-gray-100 dark:hover:bg-white/[0.08] [&::-webkit-details-marker]:hidden">
                  <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-900 ring-1 ring-emerald-900/5 dark:bg-emerald-950 dark:text-emerald-100 dark:ring-white/10">{initial}</span>
                  <span className="hidden max-w-24 truncate text-sm font-medium sm:inline">{username}</span>
                  <span aria-hidden="true" className="text-xs text-gray-400">⌄</span>
                </summary>
                <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-black/[0.08] bg-white p-2 shadow-xl shadow-black/10 dark:border-white/[0.1] dark:bg-gray-900">
                  <div className="border-b border-gray-100 px-3 py-2 dark:border-white/[0.08]">
                    <p className="truncate text-sm font-semibold">{username}</p>
                    <p className="text-xs text-gray-500">{t(language, 'profileMenu')}</p>
                  </div>
                  <Link href="/profile" className="block rounded-xl px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-white/[0.06]">{t(language, 'profile')}</Link>
                  <Link href="/my-songs" className="block rounded-xl px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-white/[0.06]">{t(language, 'mySongs')}</Link>
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <span className="text-sm">{t(language, 'theme')}</span>
                    <ThemeToggle language={language} />
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <span className="text-sm">{t(language, 'language')}</span>
                    <LanguageToggle language={language} />
                  </div>
                  <div className="border-t border-gray-100 pt-1 dark:border-white/[0.08]">
                    <LogoutButton language={language} />
                  </div>
                </div>
              </details>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-xl px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/[0.06]">
                {t(language, 'signIn')}
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-gray-950 px-3 py-2 text-sm font-semibold text-white transition hover:bg-gray-800 dark:bg-white dark:text-gray-950 dark:hover:bg-gray-200"
              >
                <span className="hidden sm:inline">{t(language, 'register')}</span><span className="sm:hidden">+</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
