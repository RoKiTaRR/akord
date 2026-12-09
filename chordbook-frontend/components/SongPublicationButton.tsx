'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { t, type Language } from '../lib/i18n';

export default function SongPublicationButton({
  songId,
  published,
  language,
}: {
  songId: string | number;
  published: boolean;
  language: Language;
}) {
  const router = useRouter();
  const [isPublished, setIsPublished] = useState(published);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function togglePublication() {
    setSaving(true);
    setError('');
    try {
      const nextState = !isPublished;
      const response = await fetch(`/api/songs/${encodeURIComponent(String(songId))}/publication`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: nextState }),
      });

      if (!response.ok) {
        setError(t(language, 'publicationFailed'));
        return;
      }

      setIsPublished(nextState);
      router.refresh();
    } catch {
      setError(t(language, 'publicationFailed'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={togglePublication}
        disabled={saving}
        aria-label={t(language, isPublished ? 'unpublishSong' : 'publishSong')}
        className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800"
      >
        {saving
          ? t(language, 'saving')
          : t(language, isPublished ? 'unpublishSong' : 'publishSong')}
      </button>
      {error && <p role="alert" className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
