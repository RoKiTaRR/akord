import Link from 'next/link';
import ThemeToggle from './ThemeToggle';
import LogoutButton from './LogoutButton';

export default function Toolbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur">
      <div className="container flex items-center justify-between h-14">
        <div className="flex items-center gap-3">
          <Link href="/" className="font-bold text-lg">ChordBook</Link>
          <Link href="/songs" className="text-sm hover:underline">Songs</Link>
          <Link href="/editor/new" className="text-sm hover:underline">New</Link>
          <Link href="/me" className="text-sm hover:underline">My</Link>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
