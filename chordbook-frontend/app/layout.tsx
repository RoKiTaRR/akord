import './globals.css';
import Toolbar from '../components/Toolbar';
import type { Metadata } from 'next';
import Script from 'next/script';

const themeInitScript = `
(function() {
  try {
    var stored = window.localStorage.getItem('theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = stored === 'light' || stored === 'dark' ? stored : (prefersDark ? 'dark' : 'light');
    var doc = document.documentElement;
    if (theme === 'dark') {
      doc.classList.add('dark');
    } else {
      doc.classList.remove('dark');
    }
    doc.setAttribute('data-theme', theme);
  } catch (err) {
    console.error('Theme init failed', err);
  }
})();`;

export const metadata: Metadata = {
  title: 'ChordBook',
  description: 'Songs and chords manager',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors">
        <Script id="theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <Toolbar />
        <main className="container py-6">{children}</main>
      </body>
    </html>
  );
}
