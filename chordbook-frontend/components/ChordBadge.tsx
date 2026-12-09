'use client';

import { useState } from 'react';
import ChordDiagram from './ChordDiagram';
import type { Language } from '../lib/i18n';

export default function ChordBadge({
  chord,
  language = 'uk',
}: {
  chord: string;
  language?: Language;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={chord}
        className="inline-flex items-center rounded-md border border-transparent px-1.5 py-0.5 font-mono text-xs font-semibold text-emerald-800 transition hover:border-emerald-200 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500 dark:text-emerald-200 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/60"
      >
        {chord}
      </button>
      <ChordDiagram chord={open ? chord : null} language={language} onClose={() => setOpen(false)} />
    </>
  );
}
