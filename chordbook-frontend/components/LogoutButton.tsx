'use client';
import { t, type Language } from '../lib/i18n';

export default function LogoutButton({ language = 'uk' }: { language?: Language }) {
  async function onClick() {
    const response = await fetch('/api/auth/logout', { method: 'POST' });
    if (response.ok) window.location.assign('/');
  }

  return (
    <button onClick={onClick} className="px-3 py-2 border rounded">
      {t(language, 'logout')}
    </button>
  );
}
