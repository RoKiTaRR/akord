'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLanguage } from '../../lib/useLanguage';
import { t } from '../../lib/i18n';

export default function LoginPage() {
  const language = useLanguage();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      if (res.ok) {
        router.replace('/my-songs');
        router.refresh();
      } else {
        setErr('invalidCredentials');
      }
    } catch {
      setErr('invalidCredentials');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto space-y-4">
      <div className="text-center space-y-2">
        <p className="text-sm uppercase tracking-wide text-emerald-500">{t(language, 'welcomeBack')}</p>
        <h1 className="text-2xl font-semibold">{t(language, 'login')}</h1>
      </div>
      <form onSubmit={onSubmit} className="space-y-3 rounded-3xl border border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-900/70 p-6 shadow-sm">
        <input
          required
          type="text"
          autoComplete="username"
          className="w-full px-4 py-2 rounded-2xl border border-gray-300 dark:border-gray-700 bg-white/90 dark:bg-gray-950/70"
          placeholder={t(language, 'identifier')}
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />
        <input
          required
          autoComplete="current-password"
          className="w-full px-4 py-2 rounded-2xl border border-gray-300 dark:border-gray-700 bg-white/90 dark:bg-gray-950/70"
          type="password"
          placeholder={t(language, 'password')}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          className="w-full px-4 py-2 rounded-2xl bg-emerald-600 text-white font-semibold hover:bg-emerald-500 disabled:opacity-50"
          disabled={loading}
        >
          {loading ? t(language, 'signingIn') : t(language, 'signIn')}
        </button>
      </form>
      {err && <p className="text-red-600 text-sm text-center">{t(language, 'invalidCredentials')}</p>}
      <p className="text-center text-sm text-gray-600 dark:text-gray-400">
        {t(language, 'noAccount')}{' '}
        <Link href="/register" className="font-medium text-emerald-700 underline dark:text-emerald-300">
          {t(language, 'register')}
        </Link>
      </p>
    </div>
  );
}
