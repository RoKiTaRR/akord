export function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  const saved = localStorage.getItem('theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function toggleTheme() {
  const html = document.documentElement;
  const next = html.classList.contains('dark') ? 'light' : 'dark';
  html.classList.toggle('dark', next === 'dark');
  localStorage.setItem('theme', next);
}
