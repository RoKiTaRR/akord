'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import { decorateLyrics } from '../lib/transpose';
import { lyricsSanitizeSchema } from '../lib/lyrics';
import ChordDiagram from './ChordDiagram';
import type { Language } from '../lib/i18n';

export default function LyricsContent({
  markdown,
  language = 'uk',
}: {
  markdown?: string | null;
  language?: Language;
}) {
  const [selectedChord, setSelectedChord] = useState<string | null>(null);
  return (
    <>
      <div className="prose dark:prose-invert max-w-none lyrics-markdown">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeRaw, [rehypeSanitize, lyricsSanitizeSchema]]}
          components={{
            span: ({ className, children }) =>
              className === 'chord-token' ? (
                <button
                  type="button"
                  className="chord-token"
                  aria-label={`${String(children)} ${language === 'uk' ? 'аплікатура' : 'fingering'}`}
                  onClick={() => setSelectedChord(String(children))}
                >
                  {children}
                </button>
              ) : <span>{children}</span>,
          h1: ({ children }) => (
            <h2 className="mt-4 border-b border-gray-200 pb-2 text-2xl font-semibold dark:border-gray-800">
              {children}
            </h2>
          ),
          h2: ({ children }) => <h3 className="mt-3 text-xl font-semibold">{children}</h3>,
          strong: ({ children }) => (
            <strong className="text-emerald-600 dark:text-emerald-300">{children}</strong>
          ),
          p: ({ children }) => <p className="whitespace-pre-wrap leading-relaxed">{children}</p>,
          ul: ({ children }) => <ul className="list-disc space-y-1 pl-6">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal space-y-1 pl-6">{children}</ol>,
          code: ({ children }) => (
            <code className="rounded bg-gray-100 px-1 py-0.5 text-sm dark:bg-gray-800">
              {children}
            </code>
          ),
          }}
        >
          {decorateLyrics(markdown, language)}
        </ReactMarkdown>
      </div>
      <ChordDiagram chord={selectedChord} language={language} onClose={() => setSelectedChord(null)} />
    </>
  );
}
