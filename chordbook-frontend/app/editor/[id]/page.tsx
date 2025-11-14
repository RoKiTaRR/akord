'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { transposeText } from '../../../lib/transpose';

export default function EditSong({ params }: { params: { id: string } }) {
  const id = params.id;
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [lyricsMd, setLyrics] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/songs/${id}?populate=*`, { cache: 'no-store' })
      .then(r => r.json())
      .then(d => {
        const s = d.data?.attributes ?? d.data ?? {};
        setTitle(s.title || '');
        setLyrics(s.lyricsMd || '');
      });
  }, [id]);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    setLoading(true);
    const res = await fetch(`/api/songs/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type':'application/json' },
      body: JSON.stringify({ title, lyricsMd })
    });
    setLoading(false);
    if (res.ok) router.push('/me'); else setErr('Failed to update');
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-wide text-emerald-500">Composer</p>
          <h1 className="text-3xl font-semibold">Edit Song</h1>
        </div>
      </div>
      <form onSubmit={onSave} className="space-y-4 rounded-3xl border border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-900/70 p-6 shadow-sm">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-300">Title</label>
          <input
            className="w-full rounded-2xl border border-gray-300 dark:border-gray-700 bg-white/90 dark:bg-gray-950/70 px-4 py-2 text-lg font-semibold focus:ring focus:ring-emerald-200 dark:focus:ring-emerald-900"
            value={title}
            onChange={e=>setTitle(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-300">Lyrics / Markdown</label>
          <textarea
            className="w-full h-72 p-3 rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-950/50 font-mono text-sm focus:ring focus:ring-emerald-200 dark:focus:ring-emerald-900"
            value={lyricsMd}
            onChange={e=>setLyrics(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button type="button" onClick={()=>setLyrics(transposeText(lyricsMd, 1))} className="px-3 py-2 rounded-xl border border-emerald-500 text-emerald-600 dark:text-emerald-300">
              +1
            </button>
            <button type="button" onClick={()=>setLyrics(transposeText(lyricsMd, -1))} className="px-3 py-2 rounded-xl border border-emerald-500 text-emerald-600 dark:text-emerald-300">
              -1
            </button>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 rounded-2xl bg-emerald-600 text-white font-semibold shadow hover:bg-emerald-500 disabled:opacity-50"
          >
            {loading ? 'Updating...' : 'Update'}
          </button>
        </div>
        {err && <p className="text-red-600 text-sm">{err}</p>}
      </form>
    </div>
  );
}
