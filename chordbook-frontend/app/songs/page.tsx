import Link from 'next/link';
import type { Metadata } from 'next';
import { getSongs } from '../../lib/api';
import SongCard from '../../components/SongCard';
import { getSiteUrl } from '../../lib/seo';
import { getLanguage } from '../../lib/i18n.server';
import { songCountKey, t } from '../../lib/i18n';
import { SONG_KEYS } from '../../lib/songOptions';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: { q?: string | string[] };
}): Promise<Metadata> {
  const q = typeof searchParams.q === 'string' ? searchParams.q.trim() : '';
  const language = await getLanguage();
  const title =
    language === 'uk'
      ? q
        ? `Пошук: ${q} | ChordBook`
        : 'Пісні й акорди | ChordBook'
      : q
        ? `Search: ${q} | ChordBook`
        : 'Songs and chords | ChordBook';
  const description = q
    ? language === 'uk'
      ? `Результати пошуку пісень за запитом «${q}».`
      : `Song search results for “${q}”.`
    : language === 'uk'
      ? 'Каталог пісень та акордів ChordBook.'
      : 'ChordBook song and chord catalogue.';
  const canonical = new URL('/songs', getSiteUrl());
  if (q) canonical.searchParams.set('q', q);

  return {
    title,
    description,
    alternates: { canonical: canonical.toString() },
    openGraph: { title, description, url: canonical.toString(), type: 'website' },
  };
}

export default async function SongsPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const language = await getLanguage();
  const qValue = searchParams?.q;
  const q = typeof qValue === 'string' ? qValue.trim() : '';
  const selectedKey = typeof searchParams?.key === 'string' ? searchParams.key : '';
  const pageValue = Number(searchParams?.page ?? 1);
  const page = Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const pageSize = 12;

  const params: Record<string, string | number> = {
    'pagination[page]': page,
    'pagination[pageSize]': pageSize,
    sort: 'publishedAt:desc',
  };
  if (q) {
    params['filters[$or][0][title][$containsi]'] = q;
    params['filters[$or][1][artist][name][$containsi]'] = q;
    params['filters[$or][2][genre][name][$containsi]'] = q;
  }
  if (selectedKey) {
    params['filters[key][$eq]'] = selectedKey;
  }
  const { data, meta } = await getSongs(params);
  const total = meta?.pagination?.total ?? data.length;
  const pageCount = Math.max(meta?.pagination?.pageCount ?? 1, 1);
  return (
    <section className="space-y-8">
      <header className="rounded-3xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50 via-white to-teal-50 px-6 py-7 shadow-sm dark:border-emerald-900/60 dark:from-emerald-950/50 dark:via-gray-900 dark:to-teal-950/40 sm:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-300">
          {t(language, 'catalogEyebrow')}
        </p>
        <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {t(language, 'catalogTitle')}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-gray-600 dark:text-gray-300">
              {t(language, 'catalogDescription')}
            </p>
          </div>
          <p className="shrink-0 text-sm text-gray-500 dark:text-gray-400">
            {q ? t(language, 'found') : t(language, 'inCollection')}{' '}
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              {total}
            </span>{' '}
            {t(language, songCountKey(language, total))}
          </p>
        </div>
      </header>

      <form
        role="search"
        className="grid gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/[0.04] sm:grid-cols-[1fr_auto_auto] dark:bg-gray-900 dark:ring-white/[0.06]"
        action="/songs"
      >
        <label className="sr-only" htmlFor="song-search">
          {t(language, 'searchLabel')}
        </label>
        <input
          id="song-search"
          type="search"
          name="q"
          defaultValue={q}
          placeholder={t(language, 'searchPlaceholder')}
          className="min-w-0 rounded-xl border-0 bg-gray-50 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:ring-2 focus:ring-emerald-500/30 dark:bg-white/[0.04]"
        />
        <label className="sr-only" htmlFor="song-key-filter">{t(language, 'filterKey')}</label>
        <select id="song-key-filter" name="key" defaultValue={selectedKey} className="rounded-xl border-0 bg-gray-50 px-3 py-3 text-sm text-gray-700 outline-none focus:ring-2 focus:ring-emerald-500/30 dark:bg-white/[0.04] dark:text-gray-200">
          <option value="">{t(language, 'allKeys')}</option>
          {SONG_KEYS.map((songKey) => <option key={songKey.value} value={songKey.value}>{songKey.label}</option>)}
        </select>
        <button className="rounded-xl bg-gray-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 dark:bg-white dark:text-gray-950 dark:hover:bg-gray-200">
          {t(language, 'searchButton')}
        </button>
      </form>

      {data.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((song: any) => (
            <SongCard key={song.id} song={song} language={language} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-300 px-6 py-12 text-center dark:border-gray-700">
          <h2 className="text-lg font-semibold">
            {q ? t(language, 'noSongsFound') : t(language, 'noSongsYet')}
          </h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            {q
              ? t(language, 'changeSearch')
              : t(language, 'addFirstSong')}
          </p>
          {q && (
            <Link
              className="mt-4 inline-flex text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
              href="/songs"
            >
              {t(language, 'showAllSongs')}
            </Link>
          )}
        </div>
      )}

      {pageCount > 1 && (
        <nav
          aria-label={t(language, 'songPages')}
          className="flex items-center justify-between border-t border-gray-200 pt-4 dark:border-gray-800"
        >
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {t(language, 'page')} {meta?.pagination?.page ?? page} {t(language, 'of')} {pageCount}
          </span>
          <div className="flex gap-2">
            <Link
              aria-disabled={page <= 1}
              className={`rounded-lg border px-3 py-2 text-sm ${
                page <= 1
                  ? 'pointer-events-none opacity-40'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
              href={`/songs?page=${page - 1}${q ? `&q=${encodeURIComponent(q)}` : ''}${selectedKey ? `&key=${encodeURIComponent(selectedKey)}` : ''}`}
            >
              {t(language, 'previous')}
            </Link>
            <Link
              aria-disabled={page >= pageCount}
              className={`rounded-lg border px-3 py-2 text-sm ${
                page >= pageCount
                  ? 'pointer-events-none opacity-40'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
              href={`/songs?page=${page + 1}${q ? `&q=${encodeURIComponent(q)}` : ''}${selectedKey ? `&key=${encodeURIComponent(selectedKey)}` : ''}`}
            >
              {t(language, 'next')}
            </Link>
          </div>
        </nav>
      )}
    </section>
  );
}
