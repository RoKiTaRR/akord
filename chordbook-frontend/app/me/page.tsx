import Link from 'next/link';
import { redirect } from 'next/navigation';
import { authFetch } from '../../lib/authFetch.server';

export default async function MePage() {
  let data;
  try {
    data = await authFetch('/api/my/songs');
  } catch (err: any) {
    if (err?.message === 'UNAUTHORIZED') {
      redirect('/login');
    }
    throw err;
  }

  const songs = data?.data || [];

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">My Songs</h1>
      <ul className="space-y-2">
        {songs.map((s: any) => {
          const id = s.id ?? s?.documentId ?? s?.attributes?.id;
          const title = s.title ?? s?.attributes?.title ?? 'Untitled';
          return (
            <li key={id} className="border rounded p-3 flex items-center justify-between">
              <span>{title}</span>
              <Link className="underline text-sm" href={`/songs/${id}`}>
                Open
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
