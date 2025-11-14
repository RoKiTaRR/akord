import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { getSong } from '@/lib/api';
import ChordBadge from '@/components/ChordBadge';

function extractChords(chordsJson?: any) {
  if (!chordsJson) return [];
  try {
    const parsed = typeof chordsJson === 'string' ? JSON.parse(chordsJson) : chordsJson;
    return parsed?.map((c: any) => c.chord).filter(Boolean) ?? [];
  } catch {
    return [];
  }
}

function decorateLyrics(md?: string | null) {
  if (!md) return '';
  const normalized = md.replace(/\\n/g, '\n');
  return normalized.replace(
    /(^|[\s(])([A-Ga-g][b#]?(?:maj7|maj|min7|min|m7|m|dim|aug|sus2|sus4|7)?)(?=$|[\s),.:;])/g,
    (_, prefix, chord) => `${prefix}<span class="chord-token">${chord}</span>`
  );
}

export default async function SongDetail({ params }: { params: { id: string } }) {
  const { data } = await getSong(params.id);
  const s = data?.attributes ?? data;
  const artist = s?.artist?.data?.attributes?.name ?? s?.artist?.name;
  const album = s?.album?.data?.attributes?.title ?? s?.album?.title;
  const genre = s?.genre?.data?.attributes?.name ?? s?.genre?.name;
  const chords = extractChords(s?.chords);
  const lyrics = decorateLyrics(s?.lyricsMd);

  return (
    <article className="space-y-6">
      <div className="rounded-3xl border border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/70 px-6 py-5 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold">{s?.title ?? 'Song'}</h1>
            <div className="text-sm text-gray-500 dark:text-gray-400 flex flex-wrap gap-3 mt-1">
              {artist && <span>Artist: {artist}</span>}
              {album && (
                <span>
                  Album: <span className="font-medium">{album}</span>
                </span>
              )}
              {genre && (
                <span className="px-2 py-0.5 rounded-full border border-gray-300 dark:border-gray-700 text-xs">
                  {genre}
                </span>
              )}
            </div>
          </div>
          <Link
            href={`/editor/${s?.id ?? params.id}`}
            className="text-sm font-semibold text-emerald-600 dark:text-emerald-300 border border-emerald-400/70 rounded-xl px-4 py-2 hover:bg-emerald-50 dark:hover:bg-emerald-900/40"
          >
            Edit
          </Link>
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
          rehypePlugins={[rehypeRaw]}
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
  );
}
