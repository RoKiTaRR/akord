'use client';
import { useEffect, useState } from 'react';
import { getInitialTheme } from '../lib/theme';
import { t, type Language } from '../lib/i18n';

type Theme = 'light' | 'dark' | null;

export default function ThemeToggle({ language }: { language: Language }) {
  const [theme, setTheme] = useState<Theme>(null);

  useEffect(() => {
    const initial =
      document?.documentElement.dataset.theme === 'light' ||
      document?.documentElement.dataset.theme === 'dark'
        ? (document.documentElement.dataset.theme as 'light' | 'dark')
        : getInitialTheme();

    setTheme(initial);
    document.documentElement.classList.toggle('dark', initial === 'dark');
    document.documentElement.dataset.theme = initial;
    localStorage.setItem('theme', initial);
  }, []);

  useEffect(() => {
    if (!theme) return;
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggle = () => {
    if (!theme) return;
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const label =
    theme === 'light'
      ? `🌞 ${t(language, 'themeLight')}`
      : theme === 'dark'
        ? `🌙 ${t(language, 'themeDark')}`
        : `🌗 ${t(language, 'theme')}`;

  return (
    <button
      onClick={toggle}
      className="px-3 py-2 border rounded-md text-sm min-w-[90px]"
      disabled={!theme}
    >
      {label}
    </button>
  );
}
