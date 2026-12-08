import Link from 'next/link';
import { redirect } from 'next/navigation';
import { authFetch } from '../../lib/authFetch.server';
import { ApiError } from '../../lib/apiError';
import { getLanguage } from '../../lib/i18n.server';
import { t } from '../../lib/i18n';

export default async function MePage() {
  const language = await getLanguage();
  let data;
  try {
    data = await authFetch('/api/my/songs');
  } catch (err: any) {
    if (err instanceof ApiError && err.status === 401) {
      redirect('/login');
    }
    throw err;
  }

  const songs = data?.data || [];

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">{t(language, 'mySongs')}</h1>
      <ul className="space-y-2">
        {songs.map((s: any) => {
          const id = s.id ?? s?.documentId ?? s?.attributes?.id;
          const title = s.title ?? s?.attributes?.title ?? t(language, 'songFallback');
          return (
            <li key={id} className="border rounded p-3 flex items-center justify-between">
              <span>{title}</span>
              <Link className="underline text-sm" href={`/songs/${id}`}>
                {t(language, 'open')}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
