'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import ThemeToggle from './ThemeToggle';
import LogoutButton from './LogoutButton';
import LanguageToggle from './LanguageToggle';
import { t, type Language } from '../lib/i18n';

export function MobileNavigationMenu({
  language,
  authenticated,
}: {
  language: Language;
  authenticated: boolean;
}) {
  const pathname = usePathname();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <div className="relative md:hidden">
      <button
        ref={triggerRef}
        type="button"
        aria-label={t(language, open ? 'closeNavigation' : 'openNavigation')}
        aria-expanded={open}
        aria-controls="mobile-navigation-menu"
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 transition hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500 dark:text-gray-200 dark:hover:bg-white/[0.08]"
      >
        {open ? (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none">
            <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none">
            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        )}
      </button>
      {open && (
        <nav
          id="mobile-navigation-menu"
          aria-label={t(language, 'mobileNavigation')}
          className="absolute left-0 top-full z-50 mt-2 w-64 rounded-2xl border border-black/[0.08] bg-white p-2 shadow-xl shadow-black/10 dark:border-white/[0.1] dark:bg-gray-900"
        >
          <Link href="/songs" onClick={closeMenu} className="block rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-gray-100 dark:hover:bg-white/[0.06]">
            {t(language, 'catalog')}
          </Link>
          {authenticated && (
            <>
              <Link href="/my-songs" onClick={closeMenu} className="block rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-gray-100 dark:hover:bg-white/[0.06]">
                {t(language, 'mySongs')}
              </Link>
            </>
          )}
        </nav>
      )}
    </div>
  );
}

export function ProfileMenu({
  language,
  username,
  initial,
}: {
  language: Language;
  username: string;
  initial: string;
}) {
  const pathname = usePathname();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={t(language, 'profileMenu')}
        aria-expanded={open}
        aria-controls="profile-menu"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500 dark:hover:bg-white/[0.08]"
      >
        <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-900 ring-1 ring-emerald-900/5 dark:bg-emerald-950 dark:text-emerald-100 dark:ring-white/10">
          {initial}
        </span>
        <span className="hidden max-w-24 truncate text-sm font-medium sm:inline">{username}</span>
        <span aria-hidden="true" className="text-xs text-gray-400">{open ? '⌃' : '⌄'}</span>
      </button>
      {open && (
        <div
          id="profile-menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-black/[0.08] bg-white p-2 shadow-xl shadow-black/10 dark:border-white/[0.1] dark:bg-gray-900"
        >
          <div className="border-b border-gray-100 px-3 py-2 dark:border-white/[0.08]">
            <p className="truncate text-sm font-semibold">{username}</p>
            <p className="text-xs text-gray-500">{t(language, 'profileMenu')}</p>
          </div>
          <Link href="/profile" onClick={closeMenu} className="block rounded-xl px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-white/[0.06]">
            {t(language, 'profile')}
          </Link>
          <Link href="/my-songs" onClick={closeMenu} className="block rounded-xl px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-white/[0.06]">
            {t(language, 'mySongs')}
          </Link>
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <span className="text-sm">{t(language, 'theme')}</span>
            <ThemeToggle language={language} />
          </div>
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <span className="text-sm">{t(language, 'language')}</span>
            <LanguageToggle language={language} />
          </div>
          <div className="border-t border-gray-100 pt-1 dark:border-white/[0.08]" onClick={closeMenu}>
            <LogoutButton language={language} />
          </div>
        </div>
      )}
    </div>
  );
}
