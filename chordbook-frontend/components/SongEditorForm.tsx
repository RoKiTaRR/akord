'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { extractSongChords } from '../lib/chordLyrics';
import { t, type TranslationKey } from '../lib/i18n';
import { useLanguage } from '../lib/useLanguage';
import { getQuickChords, SONG_KEYS } from '../lib/songOptions';
import { transposeText } from '../lib/transpose';
import LyricsContent from './LyricsContent';

type SongDraft = {
  id?: number | string;
  title?: string | null;
  lyricsMd?: string | null;
  key?: string | null;
  bpm?: number | null;
};

export default function SongEditorForm({
  mode,
  song,
}: {
  mode: 'create' | 'edit';
  song?: SongDraft;
}) {
  const language = useLanguage();
  const router = useRouter();
  const lyricsRef = useRef<HTMLTextAreaElement>(null);
  const [title, setTitle] = useState(song?.title ?? '');
  const [key, setKey] = useState(song?.key ?? 'C');
  const [bpm, setBpm] = useState(Number(song?.bpm) || 96);
  const [lyricsMd, setLyrics] = useState(song?.lyricsMd ?? '');
  const [error, setError] = useState<TranslationKey | ''>('');
  const [saving, setSaving] = useState(false);
  const quickChords = getQuickChords(key);
  const isEdit = mode === 'edit';

  function insertChord(chord: string) {
    const textarea = lyricsRef.current;
    const start = textarea?.selectionStart ?? lyricsMd.length;
    const end = textarea?.selectionEnd ?? lyricsMd.length;
    const prefix = start > 0 && !/\s$/.test(lyricsMd.slice(0, start)) ? ' ' : '';
    const suffix = end < lyricsMd.length && !/^\s/.test(lyricsMd.slice(end)) ? ' ' : '';
    const token = `[${chord}]`;
    const insertion = `${prefix}${token}${suffix}`;

    setLyrics((current) => current.slice(0, start) + insertion + current.slice(end));
    requestAnimationFrame(() => {
      textarea?.focus();
      const cursor = start + prefix.length + token.length;
      textarea?.setSelectionRange(cursor, cursor);
    });
  }

  function insertSection(section: 'Verse' | 'Chorus' | 'Bridge') {
    const textarea = lyricsRef.current;
    const start = textarea?.selectionStart ?? lyricsMd.length;
    const end = textarea?.selectionEnd ?? lyricsMd.length;
    const prefix = start > 0 && !lyricsMd.slice(0, start).endsWith('\n') ? '\n' : '';
    const insertion = `${prefix}[${section}]\n`;
    setLyrics((current) => current.slice(0, start) + insertion + current.slice(end));
    requestAnimationFrame(() => {
      textarea?.focus();
      const cursor = start + insertion.length;
      textarea?.setSelectionRange(cursor, cursor);
    });
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      const response = await fetch(
        isEdit ? `/api/songs/${encodeURIComponent(String(song?.id))}` : '/api/songs',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: title.trim(),
            lyricsMd,
            chords: extractSongChords(lyricsMd),
            key,
            bpm,
          }),
        }
      );

      if (!response.ok) {
        setError(isEdit ? 'failedToUpdate' : 'failedToSave');
        return;
      }

      router.push('/my-songs');
      router.refresh();
    } catch {
      setError(isEdit ? 'failedToUpdate' : 'failedToSave');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <p className="text-sm uppercase tracking-wide text-emerald-500">{t(language, 'composer')}</p>
        <h1 className="text-3xl font-semibold">
          {t(language, isEdit ? 'editSong' : 'newSong')}
        </h1>
      </div>

      <form
        onSubmit={onSubmit}
        className="space-y-5 rounded-3xl border border-gray-200 bg-white/70 p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium">
            {t(language, 'title')}
            <input
              required
              minLength={2}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={t(language, 'songName')}
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-base dark:border-gray-700 dark:bg-gray-950"
            />
          </label>

          <label className="grid gap-2 text-sm font-medium">
            {t(language, 'key')}
            <select
              value={key}
              onChange={(event) => setKey(event.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-950"
            >
              {!SONG_KEYS.some((songKey) => songKey.value === key) && (
                <option value={key}>{key.replace('_sharp', '#').replace('_minor', 'm')}</option>
              )}
              {SONG_KEYS.map((songKey) => (
                <option key={songKey.value} value={songKey.value}>{songKey.label}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="grid gap-2 text-sm font-medium">
          <span className="flex items-center justify-between">
            {t(language, 'tempo')}
            <output>{bpm} {t(language, 'bpm')}</output>
          </span>
          <input
            type="range"
            min="40"
            max="300"
            step="1"
            value={bpm}
            onChange={(event) => setBpm(Number(event.target.value))}
            aria-label={t(language, 'tempo')}
          />
        </label>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <label htmlFor="song-lyrics" className="block text-sm font-medium">
              {t(language, 'lyricsMarkdown')}
            </label>
            <textarea
              id="song-lyrics"
              ref={lyricsRef}
              value={lyricsMd}
              onChange={(event) => setLyrics(event.target.value)}
              placeholder={`${t(language, 'chordProPlaceholder')}\n\n[Verse]\n[Am]Type lyrics here`}
              className="h-80 w-full rounded-xl border border-gray-300 bg-gray-50 p-3 font-mono text-sm dark:border-gray-700 dark:bg-gray-950"
            />

            <div className="space-y-2">
              <p className="text-xs font-medium text-gray-500">{t(language, 'sectionTemplates')}</p>
              <div className="flex flex-wrap gap-2">
                {([
                  ['Verse', 'insertVerse'],
                  ['Chorus', 'insertChorus'],
                  ['Bridge', 'insertBridge'],
                ] as const).map(([section, label]) => (
                  <button key={section} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => insertSection(section)} className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium hover:bg-gray-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1]">
                    + {t(language, label)}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500">{t(language, 'classicFormatHint')}</p>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">{t(language, 'quickChords')}</p>
              <div className="flex flex-wrap gap-2">
                {quickChords.map((chord) => (
                  <button
                    key={chord}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => insertChord(chord)}
                    className="rounded-lg border border-emerald-500/60 px-3 py-1.5 font-mono text-sm text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950"
                  >
                    {chord}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <section className="min-h-80 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950">
            <h2 className="mb-3 text-sm font-semibold">{t(language, 'livePreview')}</h2>
            {lyricsMd.trim() ? (
              <LyricsContent markdown={lyricsMd} language={language} />
            ) : (
              <p className="text-sm text-gray-500">{t(language, 'previewEmpty')}</p>
            )}
          </section>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setLyrics((current) => transposeText(current, 1))}
              className="rounded-xl border border-emerald-500 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300"
            >
              {t(language, 'transposeUp')}
            </button>
            <button
              type="button"
              onClick={() => setLyrics((current) => transposeText(current, -1))}
              className="rounded-xl border border-emerald-500 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300"
            >
              {t(language, 'transposeDown')}
            </button>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/my-songs" className="text-sm underline">
              {t(language, 'cancel')}
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-600 px-6 py-2 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              {saving
                ? t(language, 'saving')
                : t(language, isEdit ? 'update' : 'save')}
            </button>
          </div>
        </div>
        {error && <p role="alert" className="text-sm text-red-600">{t(language, error)}</p>}
      </form>
    </div>
  );
}
