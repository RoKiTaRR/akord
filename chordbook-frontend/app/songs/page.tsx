import Link from 'next/link';
import { getSongs } from '../../lib/api';
import SongCard from '../../components/SongCard';

export default async function SongsPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const q = (searchParams?.q as string) || '';
  const page = Number(searchParams?.page || 1);
  const pageSize = 12;

  const params: Record<string, string | number> = {
    'pagination[page]': page,
    'pagination[pageSize]': pageSize,
    sort: 'publishedAt:desc',
  };
  if (q) {
    params['filters[title][$containsi]'] = q;
  }
  const { data, meta } = await getSongs(params);

  return (
    <section className="space-y-6">
      <form className="flex flex-col gap-3 sm:flex-row">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search songs..."
          className="flex-1 rounded-xl border border-gray-300 dark:border-gray-700 bg-white/80 dark:bg-gray-900/70 px-4 py-2 text-sm shadow-sm focus:ring focus:ring-emerald-200 dark:focus:ring-emerald-900"
        />
        <button className="rounded-xl border border-emerald-500 text-emerald-600 dark:text-emerald-300 px-4 py-2 text-sm font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-900/40">
          Search
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.map((song: any) => (
          <SongCard key={song.id} song={song} />
        ))}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-sm text-gray-500 dark:text-gray-400">
          Page {meta?.pagination?.page} / {meta?.pagination?.pageCount}
        </span>
        <div className="flex gap-2">
          <Link
            className={`px-3 py-1 rounded-lg border text-sm ${
              page <= 1
                ? 'pointer-events-none opacity-40'
                : 'hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
            href={`/songs?page=${page - 1}&q=${encodeURIComponent(q)}`}
          >
            Prev
          </Link>
          <Link
            className={`px-3 py-1 rounded-lg border text-sm ${
              page >= (meta?.pagination?.pageCount ?? 1)
                ? 'pointer-events-none opacity-40'
                : 'hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
            href={`/songs?page=${page + 1}&q=${encodeURIComponent(q)}`}
          >
            Next
          </Link>
        </div>
      </div>
    </section>
  );
}
