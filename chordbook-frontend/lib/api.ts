const API = process.env.NEXT_PUBLIC_API_URL!;

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} ${res.statusText}: ${text}`);
  }
  return res.json() as Promise<T>;
}

const toSearchParams = (params: Record<string, string | number>) =>
  Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)]));

export async function getSongs(params: Record<string, string | number> = {}) {
  const usp = new URLSearchParams({ populate: '*', ...toSearchParams(params) });
  const res = await fetch(`${API}/api/songs?${usp.toString()}`, {
    next: { revalidate: 60, tags: ['songs'] },
  });
  return json<{ data: any[]; meta: any }>(res);
}

export async function getSong(id: string | number) {
  const res = await fetch(`${API}/api/songs/${id}?populate=*`, {
    next: { revalidate: 60, tags: ['songs', `song-${id}`] },
  });
  return json<{ data: any }>(res);
}
