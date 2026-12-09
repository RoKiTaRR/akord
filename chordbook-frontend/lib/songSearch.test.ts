import { describe, expect, it } from 'vitest';
import { buildSongListParams, normalizeSearchTerm, normalizeSongKey } from './songSearch';

describe('song search parameters', () => {
  it('normalizes repeated, blank, and Unicode search parameters', () => {
    expect(normalizeSearchTerm(['  Київський гурт\u0000 ', 'ignored'])).toBe('Київський гурт');
    expect(normalizeSearchTerm('   ')).toBe('');
    expect(normalizeSearchTerm(undefined)).toBe('');
    expect(normalizeSearchTerm('x'.repeat(150))).toHaveLength(100);
  });

  it('accepts only configured song keys', () => {
    expect(normalizeSongKey('A_minor')).toBe('A_minor');
    expect(normalizeSongKey(['invalid', 'C'])).toBe('');
    expect(normalizeSongKey('')).toBe('');
  });

  it('builds Strapi v4 filters only for non-empty normalized values', () => {
    expect(buildSongListParams('Українська пісня', 'A_minor', 2, 12)).toEqual({
      'pagination[page]': 2,
      'pagination[pageSize]': 12,
      sort: 'publishedAt:desc',
      'filters[$or][0][title][$containsi]': 'Українська пісня',
      'filters[$or][1][artist][name][$containsi]': 'Українська пісня',
      'filters[$or][2][genre][name][$containsi]': 'Українська пісня',
      'filters[key][$eq]': 'A_minor',
    });

    expect(buildSongListParams('', '', 1, 12)).not.toHaveProperty(
      'filters[$or][0][title][$containsi]'
    );
    expect(buildSongListParams('', '', 1, 12)).not.toHaveProperty('filters[key][$eq]');
  });
});
