import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildSongsApiUrl, getSongs, loadSongCatalog } from './api';
import { buildSongListParams } from './songSearch';

describe('song catalog API', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', 'https://strapi.example.test');
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('encodes Unicode and Strapi filter expressions safely in the URL', () => {
    const url = new URL(
      buildSongsApiUrl(buildSongListParams('Пісня українською', 'A_minor', 1, 12))
    );

    expect(url.pathname).toBe('/api/songs');
    expect(url.searchParams.get('filters[$or][0][title][$containsi]')).toBe(
      'Пісня українською'
    );
    expect(url.searchParams.get('filters[$or][1][lyricsMd][$containsi]')).toBe(
      'Пісня українською'
    );
    expect(url.searchParams.get('filters[key][$eq]')).toBe('A_minor');
  });

  it('returns a visible error state when Strapi is unavailable', async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError('fetch failed'));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    await expect(loadSongCatalog()).resolves.toEqual({ ok: false });
  });

  it('handles Strapi HTTP errors without throwing from the catalog loader', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response('Bad filter', { status: 400 }));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    await expect(loadSongCatalog()).resolves.toEqual({ ok: false });
    await expect(getSongs()).rejects.toMatchObject({ status: 400 });
  });

  it('returns catalog data and pagination metadata for a valid Strapi response', async () => {
    const catalog = {
      data: [{ id: 1, title: 'Пісня' }],
      meta: { pagination: { total: 1, pageCount: 1 } },
    };
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify(catalog), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    await expect(loadSongCatalog()).resolves.toEqual({ ok: true, ...catalog });
  });

  it('rejects malformed success payloads and exposes a fallback state', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ data: null }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    await expect(loadSongCatalog()).resolves.toEqual({ ok: false });
  });
});
