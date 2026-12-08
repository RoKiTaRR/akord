import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../lib/authSession.server';

export default async function EditorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  return children;
}
