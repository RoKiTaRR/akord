import { describe, expect, it } from 'vitest';
import { extractSongChords } from './chordLyrics';

describe('extractSongChords', () => {
  it('extracts unique ChordPro and chord-only line tokens', () => {
    expect(extractSongChords('[Am]Hello [C]world\nG D Em C')).toEqual([
      { index: 0, chord: 'Am' },
      { index: 1, chord: 'C' },
      { index: 2, chord: 'G' },
      { index: 3, chord: 'D' },
      { index: 4, chord: 'Em' },
    ]);
  });

  it('does not treat ordinary words as chords', () => {
    expect(extractSongChords('Hello from the chord book\nam a')).toEqual([]);
  });
});
