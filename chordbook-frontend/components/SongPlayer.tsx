'use client';

import { useEffect, useMemo, useState } from 'react';
import LyricsContent from './LyricsContent';
import { t, type Language } from '../lib/i18n';
import { transposeChord, transposeText } from '../lib/transpose';
import { getSongKeyLabel } from '../lib/songOptions';
import ChordBadge from './ChordBadge';

export default function SongPlayer({
  lyrics,
  chords = [],
  musicalKey,
  language,
}: {
  lyrics?: string | null;
  chords?: string[];
  musicalKey?: string | null;
  language: Language;
}) {
  const [semitones, setSemitones] = useState(0);
  const [capo, setCapo] = useState(0);
  const [fontSize, setFontSize] = useState(18);
  const [autoScroll, setAutoScroll] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(30);
  const [focus, setFocus] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const baseKey = getSongKeyLabel(musicalKey || 'C');
  const baseMinor = baseKey.endsWith('m');
  const concertKey =
    `${transposeChord(baseMinor ? baseKey.slice(0, -1) : baseKey, semitones)}${baseMinor ? 'm' : ''}`;
  const transposedLyrics = useMemo(
    () => transposeText(lyrics || '', semitones - capo),
    [lyrics, semitones, capo]
  );
  const displayedChords = useMemo(
    () => Array.from(new Set(chords.map((chord) => transposeChord(chord, semitones - capo)))),
    [chords, semitones, capo]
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
    <div className={focus ? 'fixed inset-0 z-50 overflow-y-auto bg-[#fafaf9] px-4 pb-24 pt-4 dark:bg-[#0b0c0e]' : 'space-y-4'}>
      {focus && (
        <div className="mx-auto flex max-w-3xl items-center justify-between px-2">
          <span className="text-sm font-semibold">ChordBook · {concertKey}</span>
          <button type="button" onClick={() => setFocus(false)} className="rounded-lg px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-white/[0.08]">{t(language, 'exitFocus')}</button>
        </div>
      )}
      <div className="sticky bottom-3 z-30 mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.08] bg-white/95 p-3 shadow-xl shadow-black/[0.08] backdrop-blur-xl dark:border-white/[0.1] dark:bg-gray-900/95">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSemitones((value) => value - 1)}
            aria-label={t(language, 'transposeDown')}
            className="rounded-lg px-2 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-white/[0.08]"
          >
            −
          </button>
          <span className="min-w-16 text-center font-mono text-sm font-semibold" aria-live="polite">
            {semitones > 0 ? `+${semitones}` : semitones}
          </span>
          <button
            type="button"
            onClick={() => setSemitones((value) => value + 1)}
            aria-label={t(language, 'transposeUp')}
            className="rounded-lg px-2 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-white/[0.08]"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setSemitones(0)}
            disabled={semitones === 0}
            className="rounded-lg px-2 py-1.5 text-xs text-gray-500 hover:bg-gray-100 disabled:opacity-40 dark:hover:bg-white/[0.08]"
          >
            {t(language, 'reset')}
          </button>
          <label className="flex items-center gap-2 border-l border-gray-200 pl-3 text-xs dark:border-white/10">
            <span>{t(language, 'capo')}</span>
            <select value={capo} onChange={(event) => setCapo(Number(event.target.value))} className="rounded-lg border-0 bg-gray-100 py-1 pl-2 pr-6 text-sm dark:bg-white/[0.08]">
              {Array.from({ length: 8 }, (_, fret) => <option key={fret} value={fret}>{fret}</option>)}
            </select>
          </label>
          <span className="text-xs text-gray-500">{t(language, 'soundingKey')}: <strong className="font-mono text-gray-900 dark:text-gray-100">{concertKey}</strong></span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="hidden items-center gap-2 text-xs sm:flex">
            <span>{fontSize}px</span>
          <input
            type="range"
            min="14"
            max="30"
            value={fontSize}
            onChange={(event) => setFontSize(Number(event.target.value))}
            aria-label={t(language, 'fontSize')}
              className="w-20 accent-emerald-600"
          />
          </label>
          <label className="flex items-center gap-2 text-xs">
            <span>{t(language, 'autoScrollSpeed')}</span>
            <input
              type="range"
              min="10"
              max="120"
              step="5"
              value={scrollSpeed}
              onChange={(event) => setScrollSpeed(Number(event.target.value))}
              aria-label={t(language, 'autoScrollSpeed')}
              className="w-16 accent-emerald-600"
            />
            <span className="min-w-12 text-gray-500">{scrollSpeed} px/s</span>
          </label>
          <button type="button" onClick={() => setAutoScroll((value) => !value)} className={`rounded-lg px-3 py-2 text-xs font-semibold ${autoScroll ? 'bg-emerald-600 text-white' : 'bg-gray-100 dark:bg-white/[0.08]'}`}>
            {autoScroll ? t(language, 'pauseScroll') : t(language, 'startScroll')}
          </button>
          <button type="button" onClick={async () => {
            setCopyError(false);
            try {
              await navigator.clipboard.writeText(transposedLyrics);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            } catch {
              setCopyError(true);
            }
          }} className="rounded-lg px-3 py-2 text-xs font-medium hover:bg-gray-100 dark:hover:bg-white/[0.08]">
            {copied ? t(language, 'copied') : t(language, 'copyChordPro')}
          </button>
          <button type="button" onClick={() => setFocus((value) => !value)} className="rounded-lg px-3 py-2 text-xs font-medium hover:bg-gray-100 dark:hover:bg-white/[0.08]">
            {focus ? t(language, 'exitFocus') : t(language, 'focusMode')}
          </button>
        </div>
      </div>
      {copyError && <p role="status" className="mx-auto max-w-4xl text-right text-xs text-red-600">{t(language, 'copyFailed')}</p>}

      {displayedChords.length > 0 && (
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-1 border-b border-gray-200/70 px-2 pb-3 dark:border-white/[0.08]">
          {displayedChords.map((chord) => <ChordBadge key={chord} chord={chord} language={language} />)}
        </div>
      )}

      <section
        className={`mx-auto rounded-3xl bg-white px-6 py-8 dark:bg-gray-900 sm:px-10 ${focus ? 'max-w-3xl' : 'max-w-4xl border border-black/[0.05] shadow-sm dark:border-white/[0.06]'}`}
        style={{ fontSize, fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
      >
        {lyrics ? (
          <LyricsContent markdown={transposedLyrics} language={language} />
        ) : (
          <p className="text-gray-500">{t(language, 'noLyrics')}</p>
        )}
      </section>
    </div>
  );
}
