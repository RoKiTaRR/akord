import Link from 'next/link';
import { redirect } from 'next/navigation';
import DeleteSongButton from '../../components/DeleteSongButton';
import SongPublicationButton from '../../components/SongPublicationButton';
import { authFetch } from '../../lib/authFetch.server';
import { ApiError } from '../../lib/apiError';
import { getLanguage } from '../../lib/i18n.server';
import { getSongKeyLabel } from '../../lib/songOptions';
import { t } from '../../lib/i18n';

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
        <ul className="space-y-3">
          {songs.map((song: {
            id?: number | string;
            documentId?: string;
            title?: string;
            key?: string;
            bpm?: number;
            publishedAt?: string | null;
            attributes?: {
              id?: number | string;
              title?: string;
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

            return (
              <li
                key={id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white/70 p-4 dark:border-gray-800 dark:bg-gray-900/70"
              >
                <div>
                  <Link
                    className="font-semibold hover:underline"
                    href={isPublished ? `/songs/${id}` : `/editor/${id}`}
                  >
                    {title}
                  </Link>
                  <p className="mt-1 text-sm text-gray-500">
                    <span className={isPublished ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}>
                      {t(language, isPublished ? 'published' : 'draft')}
                    </span>
                    {details.length > 0 && ` · ${details.join(' · ')}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link className="rounded-lg border px-3 py-2 text-sm" href={`/editor/${id}`}>
                    {t(language, 'edit')}
                  </Link>
                  <SongPublicationButton
                    songId={id}
                    published={isPublished}
                    language={language}
                  />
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
