'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LogoutButton from './LogoutButton';

export default function Nav() {
  const pathname = usePathname();
  const link = (href: string, label: string) => (
    <Link
      key={href}
      href={href}
      className={`px-3 py-2 rounded-md text-sm font-medium ${
        pathname === href
          ? 'bg-gray-200 dark:bg-gray-800'
          : 'hover:bg-gray-100 dark:hover:bg-gray-900'
      }`}
    >
      {label}
    </Link>
  );

  return (
    <nav className="sticky top-0 z-40 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur">
      <div className="container flex items-center gap-3 h-14">
        <Link href="/" className="font-bold mr-4">ChordBook</Link>
        {link('/songs', 'Songs')}
        {link('/editor/new', 'New')}
        {link('/me', 'My Songs')}
        <div className="ml-auto flex items-center gap-2">
          {link('/login', 'Login')}
          <LogoutButton />
        </div>
      </div>
    </nav>
  );
}
