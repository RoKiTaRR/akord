'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '../../lib/useLanguage';
import { t } from '../../lib/i18n';

export default function RegisterPage() {
  const language = useLanguage();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError(t(language, 'passwordsDoNotMatch'));
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });

      if (!response.ok) {
        setError(t(language, 'registrationFailed'));
        return;
      }

      router.replace('/my-songs');
      router.refresh();
    } catch {
      setError(t(language, 'registrationFailed'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="space-y-2 text-center">
        <p className="text-sm uppercase tracking-wide text-emerald-500">{t(language, 'register')}</p>
        <h1 className="text-2xl font-semibold">{t(language, 'signUp')}</h1>
      </div>

      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-3xl border border-gray-200 bg-white/70 p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
      >
        <label className="grid gap-1 text-sm">
          {t(language, 'username')}
          <input
            required
            minLength={2}
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-2 dark:border-gray-700 dark:bg-gray-950"
          />
        </label>
        <label className="grid gap-1 text-sm">
          {t(language, 'email')}
          <input
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-2 dark:border-gray-700 dark:bg-gray-950"
          />
        </label>
        <label className="grid gap-1 text-sm">
          {t(language, 'password')}
          <input
            required
            minLength={8}
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-2 dark:border-gray-700 dark:bg-gray-950"
          />
          <span className="text-xs text-gray-500">{t(language, 'passwordHint')}</span>
        </label>
        <label className="grid gap-1 text-sm">
          {t(language, 'confirmPassword')}
          <input
            required
            minLength={8}
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-2 dark:border-gray-700 dark:bg-gray-950"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
        >
          {loading ? t(language, 'signingUp') : t(language, 'signUp')}
        </button>
      </form>

      {error && <p role="alert" className="text-center text-sm text-red-600">{error}</p>}
      <p className="text-center text-sm text-gray-600 dark:text-gray-400">
        {t(language, 'haveAccount')}{' '}
        <Link href="/login" className="font-medium text-emerald-700 underline dark:text-emerald-300">
          {t(language, 'signIn')}
        </Link>
      </p>
    </div>
  );
}
