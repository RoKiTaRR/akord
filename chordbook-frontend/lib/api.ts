export class SongsApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number
  ) {
    super(message);
    this.name = 'SongsApiError';
  }
}

export function buildSongsApiUrl(
  params: Record<string, string | number> = {},
  apiBase = process.env.NEXT_PUBLIC_API_URL
) {
  if (!apiBase) {
    throw new SongsApiError('NEXT_PUBLIC_API_URL is not configured');
  }

  let url: URL;
  try {
    url = new URL('/api/songs', apiBase);
  } catch {
    throw new SongsApiError('NEXT_PUBLIC_API_URL must be a valid absolute URL');
  }

  url.searchParams.set('populate', '*');
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }

  return url.toString();
}

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) {
    throw new SongsApiError('Strapi rejected the song catalog request', res.status);
  }

  let data: unknown;
  try {
    data = await res.json();
  } catch {
    throw new SongsApiError('Strapi returned an invalid JSON response', 502);
  }

  if (!data || typeof data !== 'object' || !('data' in data)) {
    throw new SongsApiError('Strapi returned an invalid song catalog response', 502);
  }

  return data as T;
}

export async function getSongs(params: Record<string, string | number> = {}) {
  const url = buildSongsApiUrl(params);
  const res = await fetch(url, {
    next: { revalidate: 60, tags: ['songs'] },
  });
  const catalog = await json<{ data: any[]; meta: any }>(res);
  if (!Array.isArray(catalog.data)) {
    throw new SongsApiError('Strapi returned an invalid song catalog response', 502);
  }
  return catalog;
}

export async function loadSongCatalog(
  params: Record<string, string | number> = {}
): Promise<
  | { ok: true; data: any[]; meta: any }
  | { ok: false }
> {
  try {
    const catalog = await getSongs(params);
    return { ok: true, data: catalog.data, meta: catalog.meta };
  } catch (error) {
    console.error(
      '[songs] Catalog request failed',
      error instanceof SongsApiError ? { status: error.status } : 'network or response error'
    );
    return { ok: false };
  }
}

export async function getSong(id: string | number) {
  const apiBase = process.env.NEXT_PUBLIC_API_URL;
  if (!apiBase) {
    throw new SongsApiError('NEXT_PUBLIC_API_URL is not configured');
  }

  let url: URL;
  try {
    url = new URL(`/api/songs/${encodeURIComponent(String(id))}`, apiBase);
  } catch {
    throw new SongsApiError('NEXT_PUBLIC_API_URL must be a valid absolute URL');
  }
  url.searchParams.set('populate', '*');

  const res = await fetch(url.toString(), {
    next: { revalidate: 60, tags: ['songs', `song-${id}`] },
  });
  return json<{ data: any }>(res);
}
