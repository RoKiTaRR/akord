import { describe, expect, it } from 'vitest';
import { normalizeLanguage, songCountKey, t } from './i18n';

describe('interface translations', () => {
  it('uses Ukrainian by default and supports English', () => {
    expect(normalizeLanguage('unexpected')).toBe('uk');
    expect(normalizeLanguage('en')).toBe('en');
    expect(t('en', 'mySongs')).toBe('My songs');
  });

  it('formats song count labels for both languages', () => {
    expect(t('uk', songCountKey('uk', 1))).toBe('пісня');
    expect(t('uk', songCountKey('uk', 12))).toBe('пісень');
    expect(t('en', songCountKey('en', 2))).toBe('songs');
  });
});
