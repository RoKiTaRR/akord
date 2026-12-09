import { SONG_KEYS } from './songOptions';

const MAX_SEARCH_LENGTH = 100;
const SONG_KEY_VALUES = new Set<string>(SONG_KEYS.map(({ value }) => value));

export function normalizeSearchTerm(value?: string | string[]): string {
  const firstValue = Array.isArray(value) ? value[0] : value;
  if (typeof firstValue !== 'string') return '';

  return firstValue
    .normalize('NFC')
    .replace(/\0/g, '')
    .trim()
    .slice(0, MAX_SEARCH_LENGTH);
}

export function normalizeSongKey(value?: string | string[]): string {
  const firstValue = Array.isArray(value) ? value[0] : value;
  return typeof firstValue === 'string' && SONG_KEY_VALUES.has(firstValue)
    ? firstValue
    : '';
}

export function buildSongListParams(
  query: string,
  key: string,
  page: number,
  pageSize: number
): Record<string, string | number> {
  const params: Record<string, string | number> = {
    'pagination[page]': page,
    'pagination[pageSize]': pageSize,
    sort: 'publishedAt:desc',
  };

  if (query) {
    params['filters[$or][0][title][$containsi]'] = query;
    params['filters[$or][1][artist][name][$containsi]'] = query;
    params['filters[$or][2][genre][name][$containsi]'] = query;
  }

  if (key) {
    params['filters[key][$eq]'] = key;
  }

  return params;
}
