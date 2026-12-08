'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { t, type Language } from '../lib/i18n';

export default function DeleteSongButton({
  songId,
  language,
}: {
  songId: string | number;
  language: Language;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  async function deleteSong() {
    if (!window.confirm(t(language, 'confirmDelete'))) return;

    setDeleting(true);
    setError('');
    try {
      const response = await fetch(`/api/songs/${songId}`, { method: 'DELETE' });
      if (!response.ok) {
        setError(t(language, 'failedToDelete'));
        setDeleting(false);
        return;
      }

      router.push('/my-songs');
      router.refresh();
    } catch {
      setError(t(language, 'failedToDelete'));
      setDeleting(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={deleteSong}
        disabled={deleting}
        className="rounded-xl border border-red-400/70 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 dark:text-red-300 dark:hover:bg-red-950/40"
      >
        {deleting ? t(language, 'deleting') : t(language, 'deleteSong')}
      </button>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
