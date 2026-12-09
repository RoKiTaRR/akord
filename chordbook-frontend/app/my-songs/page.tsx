import Link from 'next/link';
import { redirect } from 'next/navigation';
import DeleteSongButton from '../../components/DeleteSongButton';
import SongPublicationButton from '../../components/SongPublicationButton';
import ChordBadge from '../../components/ChordBadge';
import { authFetch } from '../../lib/authFetch.server';
import { ApiError } from '../../lib/apiError';
import { getLanguage } from '../../lib/i18n.server';
import { getSongKeyLabel } from '../../lib/songOptions';
import { t } from '../../lib/i18n';
import { extractSongChords } from '../../lib/chordLyrics';

export default async function MySongsPage() {
  const language = await getLanguage();
  let response;
  try {
    response = await authFetch('/api/my/songs');
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect('/login');
    }
    throw error;
  }

  const songs = Array.isArray(response?.data) ? response.data : [];

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{t(language, 'mySongs')}</h1>
        <Link
          href="/editor/new"
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
        >
          + {t(language, 'addSong')}
        </Link>
      </div>

      {songs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 p-8 text-center dark:border-gray-700">
          <p className="text-gray-500">{t(language, 'noSongsYet')}</p>
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {songs.map((song: {
            id?: number | string;
            documentId?: string;
            title?: string;
            lyricsMd?: string | null;
            key?: string;
            bpm?: number;
            publishedAt?: string | null;
            attributes?: {
              id?: number | string;
              title?: string;
              lyricsMd?: string | null;
              key?: string;
              bpm?: number;
              publishedAt?: string | null;
            };
          }) => {
            const id = song.id ?? song.documentId ?? song.attributes?.id;
            if (id == null) return null;
            const title = song.title ?? song.attributes?.title ?? t(language, 'songFallback');
            const key = song.key ?? song.attributes?.key;
            const bpm = song.bpm ?? song.attributes?.bpm;
            const publishedAt = song.publishedAt ?? song.attributes?.publishedAt ?? null;
            const isPublished = Boolean(publishedAt);
            const details = [
              key ? `${t(language, 'key')}: ${getSongKeyLabel(key)}` : '',
              bpm ? `${bpm} ${t(language, 'bpm')}` : '',
            ].filter(Boolean);
            const chords = extractSongChords(song.lyricsMd ?? song.attributes?.lyricsMd)
              .map(({ chord }) => chord)
              .slice(0, 5);

            return (
              <li
                key={id}
                className="flex min-h-44 min-w-0 flex-col rounded-2xl border border-gray-200 bg-white/75 p-4 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900/75"
              >
                <div className="min-w-0">
                  <Link
                    className="line-clamp-2 text-base font-semibold tracking-tight hover:text-emerald-700 hover:underline dark:hover:text-emerald-300"
                    href={isPublished ? `/songs/${id}` : `/editor/${id}`}
                  >
                    {title}
                  </Link>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      isPublished
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
                        : 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
                    }`}>
                      {t(language, isPublished ? 'published' : 'draft')}
                    </span>
                    {details.map((detail) => (
                      <span key={detail} className="rounded-lg bg-gray-100 px-2 py-1 text-xs text-gray-600 dark:bg-white/[0.06] dark:text-gray-300">
                        {detail}
                      </span>
                    ))}
                  </div>
                </div>
                {chords.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-1 rounded-xl bg-gray-50/80 px-2 py-1.5 dark:bg-white/[0.035]">
                    {chords.map((chord) => (
                      <ChordBadge key={chord} chord={chord} language={language} />
                    ))}
                  </div>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3 dark:border-white/[0.06]">
                  <Link className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-white/[0.06]" href={`/editor/${id}`}>
                    {t(language, 'edit')}
                  </Link>
                  <SongPublicationButton songId={id} published={isPublished} language={language} />
                  <DeleteSongButton songId={String(id)} language={language} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
