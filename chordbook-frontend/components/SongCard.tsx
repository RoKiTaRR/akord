import Link from 'next/link';
import { t, type Language } from '../lib/i18n';

export default function SongCard({ song, language = 'uk' }: { song: any; language?: Language }) {
  const id = song.id ?? song?.documentId ?? song?.attributes?.id;
  const a = song.attributes ?? song;
  const artist = a.artist?.data?.attributes?.name ?? a.artist?.name;
  const genre = a.genre?.data?.attributes?.name ?? a.genre?.name;
  const chords: string[] = Array.isArray(a.chords)
    ? Array.from(
        new Set(
          a.chords
            .map((item: any) => item?.chord)
            .filter((chord: any): chord is string => typeof chord === 'string')
        )
      )
    : [];
  const key =
    typeof a.key === 'string' ? a.key.replace('_sharp', '#') : undefined;
  const published = a.publishedAt
    ? new Date(a.publishedAt).toLocaleDateString(language === 'uk' ? 'uk-UA' : 'en-US')
    : null;

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const normalizeNewlines = (value: string) => value.replace(/\\n/g, '\n');

  const snippetHtml = a.lyricsMd
    ? escapeHtml(normalizeNewlines(a.lyricsMd))
        .replace(/[#*_`>\\-]/g, '')
        .replace(/\n{2,}/g, '\n')
        .split('\n')
        .slice(0, 3)
        .join('<br />')
    : '';

  return (
    <Link
      href={`/songs/${id}`}
      className="group block border border-gray-200/50 dark:border-gray-800 rounded-2xl p-4 bg-white/70 dark:bg-gray-900/60 backdrop-blur transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="line-clamp-1 text-lg font-semibold text-gray-900 dark:text-gray-100">
          {a.title}
        </h3>
        {published && (
          <span className="shrink-0 text-xs tracking-wide text-gray-500 dark:text-gray-400">
            {published}
          </span>
        )}
      </div>
      <div className="mt-1 text-sm text-gray-600 dark:text-gray-300 flex flex-wrap gap-2">
        {artist && <span className="font-medium">{artist}</span>}
        {genre && (
          <span className="px-2 py-0.5 rounded-full border border-gray-300 dark:border-gray-700 text-xs">
            {genre}
          </span>
        )}
        {key && (
          <span className="rounded-full border border-emerald-300 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:border-emerald-800 dark:text-emerald-200">
            {t(language, 'key')} {key}
          </span>
        )}
        {Number.isFinite(a.bpm) && (
          <span className="rounded-full border border-gray-300 px-2 py-0.5 text-xs dark:border-gray-700">
            {a.bpm} {t(language, 'bpm')}
          </span>
        )}
      </div>
      {chords.length > 0 && (
        <div aria-label={t(language, 'chords')} className="mt-3 flex flex-wrap gap-1.5">
          {chords.map((chord) => (
            <span
              key={chord}
              className="rounded-lg bg-emerald-50 px-2 py-1 font-mono text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
            >
              {chord}
            </span>
          ))}
        </div>
      )}
      {snippetHtml && (
        <p
          className="mt-3 min-h-[3.75rem] text-sm leading-5 text-gray-600 dark:text-gray-400 line-clamp-3"
          dangerouslySetInnerHTML={{ __html: snippetHtml }}
        />
      )}
      <div className="mt-3 flex items-center text-sm text-emerald-600 dark:text-emerald-300 font-semibold">
        <span className="inline-flex items-center gap-1">
          {t(language, 'openChords')}
          <svg className="h-4 w-4 transition group-hover:translate-x-0.5" viewBox="0 0 16 16" fill="currentColor">
            <path d="M4 8h7.586l-2.793-2.793 1.414-1.414L14.414 8l-4.207 4.207-1.414-1.414L11.586 9H4z" />
          </svg>
        </span>
      </div>
    </Link>
  );
}
