import Link from 'next/link';
import ChordBadge from './ChordBadge';
import { extractSongChords } from '../lib/chordLyrics';
import { t, type Language } from '../lib/i18n';
import { getSongKeyLabel } from '../lib/songOptions';
import { stripMarkdown } from '../lib/seo';

type SongRecord = {
  id?: number | string;
  documentId?: string;
  attributes?: Record<string, any>;
  [key: string]: any;
};

function relationName(value: any, field: 'name' | 'title') {
  return value?.data?.attributes?.[field] ?? value?.[field] ?? value?.attributes?.[field];
}

export default function SongCard({
  song,
  language = 'uk',
}: {
  song: SongRecord;
  language?: Language;
}) {
  const attributes = song.attributes ?? song;
  const id = song.id ?? song.documentId ?? attributes.id;
  const artist = relationName(attributes.artist, 'name');
  const genre = relationName(attributes.genre, 'name');
  const storedChords = Array.isArray(attributes.chords)
    ? attributes.chords.flatMap((item: any) =>
        typeof item?.chord === 'string' ? [item.chord] : []
      )
    : [];
  const chords = Array.from(
    new Set([
      ...storedChords,
      ...extractSongChords(attributes.lyricsMd).map(({ chord }) => chord),
    ])
  ).slice(0, 8);
  const description = stripMarkdown(attributes.lyricsMd).slice(0, 180);
  const key = typeof attributes.key === 'string' ? getSongKeyLabel(attributes.key) : '';

  return (
    <article className="group rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/[0.045] transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/[0.05] dark:bg-gray-900 dark:ring-white/[0.07] dark:hover:shadow-black/20">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link href={`/songs/${id}`} className="line-clamp-2 text-lg font-semibold tracking-tight text-gray-950 hover:text-emerald-700 dark:text-white dark:hover:text-emerald-300">
            {attributes.title}
          </Link>
          {artist && <p className="mt-1 truncate text-sm text-gray-500 dark:text-gray-400">{artist}</p>}
        </div>
        {key && (
          <span className="shrink-0 rounded-lg bg-gray-100 px-2 py-1 font-mono text-xs font-medium text-gray-700 dark:bg-white/[0.06] dark:text-gray-300">
            {key}
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
        {genre && <span>{genre}</span>}
        {genre && attributes.bpm && <span aria-hidden="true">·</span>}
        {attributes.bpm && <span>{attributes.bpm} {t(language, 'bpm')}</span>}
      </div>

      {description && <p className="mt-4 line-clamp-2 text-sm leading-6 text-gray-600 dark:text-gray-300">{description}</p>}

      {chords.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-x-1 gap-y-1.5" aria-label={t(language, 'chords')}>
          {chords.map((chord) => <ChordBadge key={chord} chord={chord} language={language} />)}
        </div>
      )}

      <div className="mt-4 border-t border-gray-100 pt-3 dark:border-white/[0.06]">
        <Link href={`/songs/${id}`} className="text-sm font-medium text-gray-500 transition group-hover:text-emerald-700 dark:text-gray-400 dark:group-hover:text-emerald-300">
          {t(language, 'openChords')} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
