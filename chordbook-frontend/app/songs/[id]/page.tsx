import Link from 'next/link';
import type { Metadata } from 'next';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import { getSong } from '@/lib/api';
import ChordBadge from '@/components/ChordBadge';
import { decorateLyrics } from '@/lib/transpose';
import { lyricsSanitizeSchema } from '@/lib/lyrics';
import { getSiteUrl, serializeJsonLd, stripMarkdown } from '@/lib/seo';
import { getLanguage } from '@/lib/i18n.server';
import { t } from '@/lib/i18n';
import { authFetch } from '@/lib/authFetch.server';
import { ApiError } from '@/lib/apiError';
import DeleteSongButton from '@/components/DeleteSongButton';

function extractChords(chordsJson?: any) {
  if (!chordsJson) return [];
  try {
    const parsed = typeof chordsJson === 'string' ? JSON.parse(chordsJson) : chordsJson;
    return parsed?.map((c: any) => c.chord).filter(Boolean) ?? [];
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const { data } = await getSong(params.id);
  const language = await getLanguage();
  const song = data?.attributes ?? data;
  const title = song?.title ?? t(language, 'songFallback');
  const description = stripMarkdown(song?.lyricsMd) ||
    (language === 'uk'
      ? `Акорди та текст пісні «${title}» у ChordBook.`
      : `Chords and lyrics for “${title}” on ChordBook.`);
  const canonical = new URL(`/songs/${encodeURIComponent(params.id)}`, getSiteUrl()).toString();

  return {
    title: `${title} | ChordBook`,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${title} | ChordBook`,
      description,
      url: canonical,
      type: 'article',
    },
  };
}

export default async function SongDetail({ params }: { params: { id: string } }) {
  const { data } = await getSong(params.id);
  const language = await getLanguage();
  const s = data?.attributes ?? data;
  let isOwner = false;
  try {
    const ownSongs = await authFetch('/api/my/songs');
    isOwner = (ownSongs?.data ?? []).some(
      (song: any) => String(song.id ?? song?.attributes?.id) === String(params.id)
    );
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 401)) {
      throw error;
    }
  }
  const artist = s?.artist?.data?.attributes?.name ?? s?.artist?.name;
  const album = s?.album?.data?.attributes?.title ?? s?.album?.title;
  const genre = s?.genre?.data?.attributes?.name ?? s?.genre?.name;
  const chords = extractChords(s?.chords);
  const lyrics = decorateLyrics(s?.lyricsMd);
  const canonical = new URL(`/songs/${encodeURIComponent(params.id)}`, getSiteUrl()).toString();
  const jsonLd = serializeJsonLd({
    '@context': 'https://schema.org',
    '@type': 'MusicComposition',
    name: s?.title,
    composer: artist ? { '@type': 'MusicGroup', name: artist } : undefined,
    inAlbum: album ? { '@type': 'MusicAlbum', name: album } : undefined,
    genre,
    musicalKey: s?.key,
    lyrics: stripMarkdown(s?.lyricsMd) || undefined,
    url: canonical,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <article className="space-y-6">
        <div className="rounded-3xl border border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/70 px-6 py-5 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-semibold">{s?.title ?? t(language, 'songFallback')}</h1>
              <div className="text-sm text-gray-500 dark:text-gray-400 flex flex-wrap gap-3 mt-1">
                {artist && <span>{t(language, 'artist')}: {artist}</span>}
                {album && (
                  <span>
                    {t(language, 'album')}: <span className="font-medium">{album}</span>
                  </span>
                )}
                {genre && (
                  <span className="px-2 py-0.5 rounded-full border border-gray-300 dark:border-gray-700 text-xs">
                    {t(language, 'genre')}: {genre}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/editor/${s?.id ?? params.id}`}
                className="text-sm font-semibold text-emerald-600 dark:text-emerald-300 border border-emerald-400/70 rounded-xl px-4 py-2 hover:bg-emerald-50 dark:hover:bg-emerald-900/40"
              >
                {t(language, 'edit')}
              </Link>
              {isOwner && (
                <DeleteSongButton songId={params.id} language={language} />
              )}
            </div>
          </div>
          {chords.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {chords.map((chord: string, idx: number) => (
                <ChordBadge key={`${chord}-${idx}`} chord={chord} />
              ))}
            </div>
          )}
        </div>

        <section className="prose dark:prose-invert max-w-none bg-white/70 dark:bg-gray-900/70 rounded-3xl border border-gray-200 dark:border-gray-800 px-6 py-6 shadow-sm lyrics-markdown">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw, [rehypeSanitize, lyricsSanitizeSchema]]}
            components={{
              h1: ({ children }) => (
                <h2 className="text-2xl font-semibold mt-4 border-b border-gray-200 dark:border-gray-800 pb-2">
                  {children}
                </h2>
              ),
              h2: ({ children }) => <h3 className="text-xl font-semibold mt-3">{children}</h3>,
              strong: ({ children }) => (
                <strong className="text-emerald-600 dark:text-emerald-300">{children}</strong>
              ),
              p: ({ children }) => <p className="leading-relaxed whitespace-pre-wrap">{children}</p>,
              ul: ({ children }) => <ul className="list-disc pl-6 space-y-1">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal pl-6 space-y-1">{children}</ol>,
              code: ({ children }) => (
                <code className="rounded bg-gray-100 dark:bg-gray-800 px-1 py-0.5 text-sm">{children}</code>
              ),
            }}
          >
            {lyrics}
          </ReactMarkdown>
        </section>
      </article>
    </>
  );
}
