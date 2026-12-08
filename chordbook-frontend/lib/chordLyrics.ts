import { isChordToken } from './transpose';

export type ParsedChord = { index: number; chord: string };

export function extractSongChords(markdown?: string | null): ParsedChord[] {
  if (!markdown) return [];

  const source = markdown.replace(/\\n/g, '\n');
  const chords: string[] = [];
  const seen = new Set<string>();
  const addChord = (value: string) => {
    if (isChordToken(value) && !seen.has(value)) {
      seen.add(value);
      chords.push(value);
    }
  };

  for (const match of source.matchAll(/\[([^\]]+)\]/g)) {
    addChord(match[1]);
  }

  for (const line of source.split(/\r?\n/)) {
    const plainLine = line.replace(/\[[^\]]+\]/g, ' ').trim();
    const tokens = plainLine.split(/\s+/).filter(Boolean);
    if (tokens.length > 0 && tokens.every(isChordToken)) {
      tokens.forEach(addChord);
    }
  }

  return chords.map((chord, index) => ({ index, chord }));
}
