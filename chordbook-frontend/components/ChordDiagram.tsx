'use client';

import { useEffect, useMemo, useState } from 'react';
import { t, type Language } from '../lib/i18n';

type ChordShape = {
  frets: number[];
  fingers: string[];
  barreFret?: number;
};

const SHAPES: Record<string, ChordShape[]> = {
  Am: [{ frets: [-1, 0, 2, 2, 1, 0], fingers: ['x', 'o', '2', '3', '1', 'o'] }],
  A: [{ frets: [-1, 0, 2, 2, 2, 0], fingers: ['x', 'o', '1', '2', '3', 'o'] }],
  C: [{ frets: [-1, 3, 2, 0, 1, 0], fingers: ['x', '3', '2', 'o', '1', 'o'] }],
  D: [{ frets: [-1, -1, 0, 2, 3, 2], fingers: ['x', 'x', 'o', '1', '3', '2'] }],
  Dm: [{ frets: [-1, -1, 0, 2, 3, 1], fingers: ['x', 'x', 'o', '2', '3', '1'] }],
  E: [{ frets: [0, 2, 2, 1, 0, 0], fingers: ['o', '2', '3', '1', 'o', 'o'] }],
  Em: [{ frets: [0, 2, 2, 0, 0, 0], fingers: ['o', '2', '3', 'o', 'o', 'o'] }],
  F: [
    { frets: [-1, 3, 3, 2, 1, 1], fingers: ['x', '3', '4', '2', '1', '1'] },
    { frets: [1, 3, 3, 2, 1, 1], fingers: ['1', '3', '4', '2', '1', '1'], barreFret: 1 },
  ],
  G: [{ frets: [3, 2, 0, 0, 0, 3], fingers: ['2', '1', 'o', 'o', 'o', '3'] }],
  Bm: [{ frets: [-1, 2, 4, 4, 3, 2], fingers: ['x', '1', '3', '4', '2', '1'], barreFret: 2 }],
};

export default function ChordDiagram({
  chord,
  language,
  onClose,
}: {
  chord: string | null;
  language: Language;
  onClose: () => void;
}) {
  const [leftHanded, setLeftHanded] = useState(false);
  const [variant, setVariant] = useState(0);
  const shapes = chord ? SHAPES[chord] : undefined;
  const shape = shapes?.[Math.min(variant, shapes.length - 1)];
  const stringXs = [30, 54, 78, 102, 126, 150];
  const firstFret = useMemo(
    () => (shape ? Math.max(1, Math.min(...shape.frets.filter((fret) => fret > 0)) - 1) : 1),
    [shape]
  );

  useEffect(() => {
    if (!chord) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [chord, onClose]);

  if (!chord) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-950/45 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="chord-dialog-title"
        className="w-full max-w-sm rounded-3xl border border-black/5 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-gray-900"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-300">
              {t(language, 'fingering')}
            </p>
            <h2 id="chord-dialog-title" className="mt-1 font-mono text-3xl font-semibold">{chord}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label={t(language, 'close')} className="rounded-full p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10">✕</button>
        </div>

        <div className="my-4 flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={leftHanded} onChange={(event) => setLeftHanded(event.target.checked)} />
            {leftHanded ? t(language, 'leftHanded') : t(language, 'rightHanded')}
          </label>
          {shapes && shapes.length > 1 && (
            <div className="flex rounded-xl bg-gray-100 p-1 text-xs dark:bg-white/[0.06]">
              {shapes.map((_, index) => (
                <button key={index} type="button" onClick={() => setVariant(index)} className={`rounded-lg px-2 py-1 ${variant === index ? 'bg-white shadow-sm dark:bg-gray-800' : ''}`}>
                  {index === 0 ? t(language, 'openShape') : t(language, 'barreShape')}
                </button>
              ))}
            </div>
          )}
        </div>

        {shape ? (
          <svg viewBox="0 0 180 220" role="img" aria-label={`${chord} ${t(language, 'fingering')}`} className={`mx-auto h-56 w-48 text-gray-700 dark:text-gray-200 ${leftHanded ? '-scale-x-100' : ''}`}>
            {stringXs.map((x, index) => (
              <text key={`open-${x}`} x={x} y="27" textAnchor="middle" className="fill-current text-[11px]">
                {shape.frets[index] === -1 ? '×' : shape.frets[index] === 0 ? '○' : ''}
              </text>
            ))}
            {stringXs.map((x) => (
              <line key={`string-${x}`} x1={x} y1="38" x2={x} y2="174" stroke="currentColor" strokeWidth="1.2" opacity=".7" />
            ))}
            {[0, 1, 2, 3, 4].map((fret) => (
              <line key={`fret-${fret}`} x1="30" y1={38 + fret * 34} x2="150" y2={38 + fret * 34} stroke="currentColor" strokeWidth={fret === 0 ? 3 : 1.2} opacity=".7" />
            ))}
            <text x="10" y="60" className="fill-current text-[10px]">{firstFret}</text>
            {shape.barreFret && (
              <rect x={shape.frets[0] === -1 ? 49 : 25} y={38 + (shape.barreFret - firstFret + 0.5) * 34 - 6} width={shape.frets[0] === -1 ? 107 : 131} height="12" rx="6" className="fill-emerald-600 dark:fill-emerald-400" />
            )}
            {shape.frets.map((fret, index) => {
              if (fret <= 0 || (shape.barreFret === fret && shape.fingers[index] === '1' && shape.frets.filter((value, i) => value === fret && shape.fingers[i] === '1').length > 1)) return null;
              const x = stringXs[index];
              const y = 38 + (fret - firstFret + 0.5) * 34;
              return (
                <g key={`dot-${index}`}>
                  <circle cx={x} cy={y} r="8" className="fill-emerald-600 dark:fill-emerald-400" />
                  <text x={x} y={y + 3} textAnchor="middle" className="fill-white text-[8px]">{shape.fingers[index]}</text>
                </g>
              );
            })}
          </svg>
        ) : (
          <p className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-600 dark:bg-white/[0.04] dark:text-gray-300">{t(language, 'unknownChord')}</p>
        )}
        <div className="mt-4 flex justify-end">
          <button type="button" onClick={onClose} className="rounded-xl bg-gray-950 px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-gray-950">{t(language, 'close')}</button>
        </div>
      </section>
    </div>
  );
}
