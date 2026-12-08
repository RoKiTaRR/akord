import { describe, expect, it } from 'vitest';
import { getQuickChords, getSongKeyLabel } from './songOptions';

describe('song key helpers', () => {
  it('suggests chords for a selected minor key', () => {
    expect(getQuickChords('A_minor')).toEqual(['Am', 'C', 'Dm', 'E', 'F', 'G']);
  });

  it('labels encoded sharp minor keys for display', () => {
    expect(getSongKeyLabel('C_sharp_minor')).toBe('C#m');
  });
});
