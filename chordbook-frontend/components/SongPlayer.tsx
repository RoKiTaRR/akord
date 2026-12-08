'use client';

import { useEffect, useMemo, useState } from 'react';
import LyricsContent from './LyricsContent';
import { t, type Language } from '../lib/i18n';
import { transposeText } from '../lib/transpose';

export default function SongPlayer({
  lyrics,
  language,
}: {
  lyrics?: string | null;
  language: Language;
}) {
  const [semitones, setSemitones] = useState(0);
  const [fontSize, setFontSize] = useState(18);
  const [autoScroll, setAutoScroll] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(30);
  const transposedLyrics = useMemo(
    () => transposeText(lyrics || '', semitones),
    [lyrics, semitones]
  );

  useEffect(() => {
    if (!autoScroll) return;

    let frame = 0;
    let previousTime = 0;
    const scroll = (time: number) => {
      if (previousTime) {
        window.scrollBy(0, (scrollSpeed * (time - previousTime)) / 1000);
      }
      previousTime = time;

      const atBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      if (atBottom) {
        setAutoScroll(false);
        return;
      }

      frame = window.requestAnimationFrame(scroll);
    };

    frame = window.requestAnimationFrame(scroll);
    return () => window.cancelAnimationFrame(frame);
  }, [autoScroll, scrollSpeed]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-gray-200 bg-white/70 p-4 dark:border-gray-800 dark:bg-gray-900/70">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSemitones((value) => value - 1)}
            className="rounded-lg border px-3 py-2"
          >
            {t(language, 'transposeDown')}
          </button>
          <button
            type="button"
            onClick={() => setSemitones((value) => value + 1)}
            className="rounded-lg border px-3 py-2"
          >
            {t(language, 'transposeUp')}
          </button>
          <span className="min-w-20 text-sm" aria-live="polite">
            {t(language, 'semitones')}: {semitones > 0 ? `+${semitones}` : semitones}
          </span>
          <button
            type="button"
            onClick={() => setSemitones(0)}
            disabled={semitones === 0}
            className="rounded-lg border px-3 py-2 disabled:opacity-50"
          >
            {t(language, 'reset')}
          </button>
        </div>

        <label className="grid gap-1 text-sm">
          <span>{t(language, 'fontSize')}: {fontSize}px</span>
          <input
            type="range"
            min="14"
            max="30"
            value={fontSize}
            onChange={(event) => setFontSize(Number(event.target.value))}
            aria-label={t(language, 'fontSize')}
          />
        </label>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={autoScroll}
            onChange={(event) => setAutoScroll(event.target.checked)}
          />
          {t(language, 'autoScroll')}
        </label>

        {autoScroll && (
          <label className="grid gap-1 text-sm">
            <span>{t(language, 'autoScrollSpeed')}: {scrollSpeed}</span>
            <input
              type="range"
              min="10"
              max="120"
              step="5"
              value={scrollSpeed}
              onChange={(event) => setScrollSpeed(Number(event.target.value))}
              aria-label={t(language, 'autoScrollSpeed')}
            />
          </label>
        )}
      </div>

      <section
        className="rounded-3xl border border-gray-200 bg-white/70 px-6 py-6 shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
        style={{ fontSize }}
      >
        {lyrics ? (
          <LyricsContent markdown={transposedLyrics} />
        ) : (
          <p className="text-gray-500">{t(language, 'noLyrics')}</p>
        )}
      </section>
    </div>
  );
}
