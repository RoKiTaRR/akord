import { describe, expect, it } from 'vitest';
import { decorateLyrics, isChordToken, transposeChord, transposeText } from './transpose';

describe('transposeChord', () => {
  it('transposes flat roots and uses flat spelling when applicable', () => {
    expect(transposeChord('Bb', 1)).toBe('B');
    expect(transposeChord('Eb', 2)).toBe('F');
    expect(transposeChord('Bb', 3)).toBe('Db');
  });

  it('transposes slash chords including their bass note', () => {
    expect(transposeChord('C/G', 2)).toBe('D/A');
    expect(transposeChord('D/F#', 2)).toBe('E/G#');
  });

  it('does not interpret lowercase words as chord tokens', () => {
    expect(isChordToken('a')).toBe(false);
    expect(isChordToken('am')).toBe(false);
    expect(decorateLyrics('a am Am')).toBe(
      'a am <span class="chord-token">Am</span>'
    );
  });
});

describe('transposeText', () => {
  it('leaves prose intact and transposes chord-only lines', () => {
    expect(transposeText('Hello from the chord book', 2)).toBe(
      'Hello from the chord book'
    );
    expect(transposeText('Am F C G', 2)).toBe('Bm G D A');
    expect(transposeText('C/G D/F#', 2)).toBe('D/A E/G#');
  });

  it('transposes ChordPro tokens without changing lyric text', () => {
    expect(transposeText('[Am]Hello [C]world', 2)).toBe('[Bm]Hello [D]world');
  });

  it('places ChordPro chord labels over the following lyric syllable', () => {
    expect(decorateLyrics('[Am]Hello [C]world')).toContain(
      '<span class="chord-placement"><span class="chord-token">Am</span><span class="chord-syllable">Hello</span></span>'
    );
  });

  it('formats supported English and Ukrainian section tags as Markdown headings', () => {
    const decorated = decorateLyrics(
      '[Verse 1]\r\n[Am]Verse text\r\n[Chorus]\n[Bridge]\n[Intro]\n[Outro]\n[Куплет 2]\n[Приспів]\n[Unknown]',
      'en'
    );

    expect(decorated).toContain('# Verse 1');
    expect(decorated).toContain('# Chorus');
    expect(decorated).toContain('# Bridge');
    expect(decorated).toContain('# Intro');
    expect(decorated).toContain('# Outro');
    expect(decorated).toContain('# Verse 2');
    expect(decorated).toContain('# Chorus');
    expect(decorated).not.toContain('[Verse 1]');
    expect(decorated).toContain('[Unknown]');
  });

  it('localizes English and Ukrainian section tags according to the active language', () => {
    const sectionTags = '[Verse 2]\n[Chorus]\n[Бридж]\n[Intro]\n[Outro]\n[Куплет 3]\n[Приспів]\n[Вступ]\n[Фінал]';
    const ukrainian = decorateLyrics(sectionTags, 'uk');
    const english = decorateLyrics(sectionTags, 'en');

    expect(ukrainian).toContain('# Куплет 2');
    expect(ukrainian).toContain('# Приспів');
    expect(ukrainian).toContain('# Бридж');
    expect(ukrainian).toContain('# Вступ');
    expect(ukrainian).toContain('# Фінал');
    expect(english).toContain('# Verse 2');
    expect(english).toContain('# Chorus');
    expect(english).toContain('# Bridge');
    expect(english).toContain('# Intro');
    expect(english).toContain('# Outro');
    expect(english).toContain('# Verse 3');
  });
});
