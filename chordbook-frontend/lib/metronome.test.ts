import { describe, expect, it } from 'vitest';
import { getMetronomeFrequency, getMetronomeInterval } from './metronome';

describe('metronome', () => {
  it('uses the song BPM to calculate beat intervals', () => {
    expect(getMetronomeInterval(120)).toBe(500);
    expect(getMetronomeInterval(60)).toBe(1000);
  });

  it('falls back to a safe tempo for invalid BPM values', () => {
    expect(getMetronomeInterval(0)).toBe(625);
    expect(getMetronomeInterval(Number.NaN)).toBe(625);
  });

  it('accents the first beat of each four-beat bar', () => {
    expect(getMetronomeFrequency(0)).toBe(1320);
    expect(getMetronomeFrequency(1)).toBe(880);
    expect(getMetronomeFrequency(4)).toBe(1320);
  });
});
