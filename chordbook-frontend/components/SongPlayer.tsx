'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import LyricsContent from './LyricsContent';
import { t, type Language } from '../lib/i18n';
import { transposeChord, transposeText } from '../lib/transpose';
import { getSongKeyLabel } from '../lib/songOptions';
import ChordBadge from './ChordBadge';
import { getMetronomeFrequency, getMetronomeInterval } from '../lib/metronome';
import {
  focusModeOverlayClassName,
  handleFocusModeKeyDown,
  lockDocumentScroll,
} from '../lib/playerFocus';

export default function SongPlayer({
  songId,
  lyrics,
  chords = [],
  musicalKey,
  tempo,
  language,
}: {
  songId: string | number;
  lyrics?: string | null;
  chords?: string[];
  musicalKey?: string | null;
  tempo?: number | null;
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
  const [metronomeOn, setMetronomeOn] = useState(false);
  const [metronomeError, setMetronomeError] = useState(false);
  const [activeBeat, setActiveBeat] = useState(-1);
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const focusContainerRef = useRef<HTMLDivElement>(null);
  const focusToggleRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const previousPathnameRef = useRef(pathname);
  const bpm = Number.isFinite(tempo) && Number(tempo) > 0 ? Number(tempo) : 96;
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

  const stopMetronome = useCallback(() => {
    setMetronomeOn(false);
    setActiveBeat(-1);
    const context = audioContextRef.current;
    audioContextRef.current = null;
    if (context && context.state !== 'closed') void context.close();
  }, []);

  const exitFocus = useCallback(() => {
    setFocus(false);
    setAutoScroll(false);
    stopMetronome();
  }, [stopMetronome]);

  useEffect(() => {
    setPortalRoot(document.body);
  }, []);

  useEffect(() => {
    if (!focus) return;
    return lockDocumentScroll(document);
  }, [focus]);

  useEffect(() => {
    if (!focus) return;

    const onKeyDown = (event: KeyboardEvent) => {
      handleFocusModeKeyDown(event, () => {
        exitFocus();
        window.requestAnimationFrame(() => focusToggleRef.current?.focus());
      });
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exitFocus, focus]);

  useEffect(() => {
    if (previousPathnameRef.current === pathname) return;
    previousPathnameRef.current = pathname;
    exitFocus();
  }, [exitFocus, pathname]);

  useEffect(() => {
    if (!autoScroll) return;

    let frame = 0;
    let previousTime = 0;
    const scroll = (time: number) => {
      if (previousTime) {
        const distance = (scrollSpeed * (time - previousTime)) / 1000;
        if (focus && focusContainerRef.current) {
          focusContainerRef.current.scrollBy(0, distance);
        } else {
          window.scrollBy(0, distance);
        }
      }
      previousTime = time;

      const atBottom = focus && focusContainerRef.current
        ? focusContainerRef.current.scrollTop + focusContainerRef.current.clientHeight >=
          focusContainerRef.current.scrollHeight - 1
        : window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      if (atBottom) {
        setAutoScroll(false);
        return;
      }

      frame = window.requestAnimationFrame(scroll);
    };

    frame = window.requestAnimationFrame(scroll);
    return () => window.cancelAnimationFrame(frame);
  }, [autoScroll, focus, scrollSpeed]);

  useEffect(() => {
    if (!metronomeOn) return;
    const context = audioContextRef.current;
    if (!context || context.state === 'closed') return;

    let beat = 0;
    const tick = () => {
      if (context.state === 'closed') return;

      const now = context.currentTime;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(getMetronomeFrequency(beat), now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(beat === 0 ? 0.3 : 0.18, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.09);
      setActiveBeat(beat);
      beat = (beat + 1) % 4;
    };

    tick();
    const intervalId = window.setInterval(tick, getMetronomeInterval(bpm));
    return () => {
      window.clearInterval(intervalId);
    };
  }, [bpm, metronomeOn]);

  useEffect(() => {
    setAutoScroll(false);
    setFocus(false);
    setSemitones(0);
    setCapo(0);
    stopMetronome();
  }, [songId, stopMetronome]);

  useEffect(() => () => {
    const context = audioContextRef.current;
    if (context && context.state !== 'closed') void context.close();
  }, []);

  function toggleMetronome() {
    if (metronomeOn) {
      stopMetronome();
      return;
    }

    if (typeof window.AudioContext === 'undefined') {
      setMetronomeError(true);
      return;
    }

    let context: AudioContext;
    try {
      context = new window.AudioContext();
    } catch {
      setMetronomeError(true);
      return;
    }

    audioContextRef.current = context;
    setMetronomeError(false);
    setMetronomeOn(true);
    void context.resume().catch(() => {
      if (audioContextRef.current !== context) return;
      audioContextRef.current = null;
      setMetronomeOn(false);
      setMetronomeError(true);
      if (context.state !== 'closed') void context.close();
    });
  }

  const player = (
    <div
      ref={focusContainerRef}
      role={focus ? 'dialog' : undefined}
      aria-modal={focus || undefined}
      aria-label={focus ? t(language, 'focusMode') : undefined}
      className={focus
        ? `${focusModeOverlayClassName} px-2 pb-3 pt-2 sm:px-4`
        : 'space-y-5'}
    >
      <div className={`sticky z-30 mx-auto flex max-w-5xl flex-wrap items-center justify-between border border-black/[0.08] bg-white/95 shadow-xl shadow-black/[0.08] backdrop-blur-xl dark:border-white/[0.1] dark:bg-gray-900/95 ${focus ? 'top-2 gap-2 rounded-xl p-2' : 'bottom-3 gap-3 rounded-2xl p-3'}`}>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSemitones((value) => value - 1)}
            aria-label={t(language, 'transposeDown')}
            className={`rounded-lg text-sm hover:bg-gray-100 dark:hover:bg-white/[0.08] ${focus ? 'px-1.5 py-1' : 'px-2 py-1.5'}`}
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
            className={`rounded-lg text-sm hover:bg-gray-100 dark:hover:bg-white/[0.08] ${focus ? 'px-1.5 py-1' : 'px-2 py-1.5'}`}
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setSemitones(0)}
            disabled={semitones === 0}
            className={`rounded-lg text-xs text-gray-500 hover:bg-gray-100 disabled:opacity-40 dark:hover:bg-white/[0.08] ${focus ? 'px-1.5 py-1' : 'px-2 py-1.5'}`}
          >
            {t(language, 'reset')}
          </button>
          <label className={`flex items-center gap-1.5 border-l border-gray-200 text-xs dark:border-white/10 ${focus ? 'pl-2' : 'gap-2 pl-3'}`}>
            <span>{t(language, 'capo')}</span>
            <select value={capo} onChange={(event) => setCapo(Number(event.target.value))} className="rounded-lg border-0 bg-gray-100 py-1 pl-2 pr-5 text-sm dark:bg-white/[0.08]">
              {Array.from({ length: 8 }, (_, fret) => <option key={fret} value={fret}>{fret}</option>)}
            </select>
          </label>
          <span className="text-xs text-gray-500">{focus ? '' : `${t(language, 'soundingKey')}: `}<strong className="font-mono text-gray-900 dark:text-gray-100">{concertKey}</strong></span>
        </div>

        <div className={`flex flex-wrap items-center ${focus ? 'gap-1' : 'gap-2'}`}>
          <label className="flex items-center gap-2 text-xs">
            <span>{fontSize}px</span>
            <input
              type="range"
              min="14"
              max="30"
              value={fontSize}
              onChange={(event) => setFontSize(Number(event.target.value))}
              aria-label={t(language, 'fontSize')}
              className={`accent-emerald-600 ${focus ? 'w-14' : 'w-20'}`}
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
              className={`accent-emerald-600 ${focus ? 'w-12' : 'w-16'}`}
            />
            <span className="min-w-12 text-gray-500">{scrollSpeed} px/s</span>
          </label>
          <button type="button" onClick={() => setAutoScroll((value) => !value)} className={`rounded-lg px-3 py-2 text-xs font-semibold ${autoScroll ? 'bg-emerald-600 text-white' : 'bg-gray-100 dark:bg-white/[0.08]'}`}>
            {autoScroll ? t(language, 'pauseScroll') : t(language, 'startScroll')}
          </button>
          <button
            type="button"
            onClick={toggleMetronome}
            aria-pressed={metronomeOn}
            aria-label={t(language, metronomeOn ? 'stopMetronome' : 'startMetronome')}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${metronomeOn ? 'bg-emerald-600 text-white' : 'bg-gray-100 hover:bg-gray-200 dark:bg-white/[0.08] dark:hover:bg-white/[0.12]'}`}
          >
            <span aria-hidden="true">♩</span>
            <span>{t(language, 'metronome')} · {bpm}</span>
            {metronomeOn && (
              <span className="flex gap-0.5" aria-hidden="true">
                {Array.from({ length: 4 }, (_, beat) => (
                  <span
                    key={beat}
                    className={`h-1.5 w-1.5 rounded-full ${activeBeat === beat ? 'bg-white' : 'bg-white/35'}`}
                  />
                ))}
              </span>
            )}
          </button>
          <button type="button" aria-label={t(language, 'copyChordPro')} onClick={async () => {
            setCopyError(false);
            try {
              await navigator.clipboard.writeText(transposedLyrics);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            } catch {
              setCopyError(true);
            }
          }} className={`rounded-lg text-xs font-medium hover:bg-gray-100 dark:hover:bg-white/[0.08] ${focus ? 'px-2 py-1.5' : 'px-3 py-2'}`}>
            {focus ? <span aria-hidden="true">{copied ? '✓' : '⧉'}</span> : (copied ? t(language, 'copied') : t(language, 'copyChordPro'))}
          </button>
          <button
            ref={focusToggleRef}
            type="button"
            onClick={() => focus ? exitFocus() : setFocus(true)}
            aria-label={t(language, focus ? 'exitFocus' : 'focusMode')}
            className={`rounded-lg text-xs font-medium hover:bg-gray-100 dark:hover:bg-white/[0.08] ${focus ? 'px-2 py-1.5' : 'px-3 py-2'}`}
          >
            {focus ? <span aria-hidden="true">×</span> : t(language, 'focusMode')}
          </button>
        </div>
      </div>
      {copyError && <p role="status" className="mx-auto max-w-4xl text-right text-xs text-red-600">{t(language, 'copyFailed')}</p>}
      {metronomeError && <p role="status" className="mx-auto max-w-4xl text-right text-xs text-amber-700 dark:text-amber-300">{t(language, 'metronomeUnavailable')}</p>}

      {displayedChords.length > 0 && (
        <div className={`mx-auto max-w-4xl border border-gray-200/80 bg-white/70 dark:border-white/[0.08] dark:bg-gray-900/70 ${focus ? 'rounded-xl px-2 py-1.5' : 'rounded-2xl px-4 py-3'}`}>
          <div className={`flex items-center justify-between gap-3 ${focus ? 'mb-1' : 'mb-2'}`}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-500 dark:text-gray-400">
              {t(language, 'songChordLibrary')}
            </h2>
            <span className="text-xs text-gray-400">{displayedChords.length}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-1 gap-y-1.5">
            {displayedChords.map((chord) => <ChordBadge key={chord} chord={chord} language={language} />)}
          </div>
        </div>
      )}

      <section
        className={`mx-auto max-w-4xl ${focus ? 'px-1 py-3' : 'rounded-3xl border border-black/[0.05] bg-white px-6 py-8 shadow-sm dark:border-white/[0.06] dark:bg-gray-900 sm:px-10'}`}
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

  return focus && portalRoot ? createPortal(player, portalRoot) : player;
}
