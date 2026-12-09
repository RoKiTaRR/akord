import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../lib/authSession.server';
import { getLanguage } from '../../lib/i18n.server';
import { t } from '../../lib/i18n';

export default async function ProfilePage() {
  const [user, language] = await Promise.all([getCurrentUser(), getLanguage()]);
  if (!user) redirect('/login');

  const rawUsername: unknown = user.username;
  const rawEmail: unknown = user.email;
  const username = typeof rawUsername === 'string' ? rawUsername : '';
  const email = typeof rawEmail === 'string' ? rawEmail : '';
  const initial = Array.from(username || email)[0]?.toUpperCase() ?? '?';

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <header className="flex items-center gap-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/[0.05] dark:bg-gray-900 dark:ring-white/[0.07]">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-xl font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">
          {initial}
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-300">{t(language, 'profile')}</p>
          <h1 className="mt-1 text-2xl font-semibold">{username || email}</h1>
          {email && <p className="mt-1 text-sm text-gray-500">{email}</p>}
        </div>
      </header>
      <Link href="/my-songs" className="inline-flex rounded-xl bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-gray-950">
        {t(language, 'mySongs')} →
      </Link>
    </section>
  );
}
