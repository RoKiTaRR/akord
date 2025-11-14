const NOTES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];

export function transposeChord(chord: string, semitones: number): string {
  const m = chord.match(/^([A-Ga-g][b#]?)(.*)$/);
  if (!m) return chord;
  const rawRoot = m[1];
  const suffix = m[2] || '';
  const normalizedRoot = rawRoot[0].toUpperCase() + (rawRoot[1]?.replace('b', '#').toUpperCase() ?? '');
  const idx = NOTES.findIndex(n => n === normalizedRoot.replace('b', '#'));
  if (idx < 0) return chord;
  const next = NOTES[(idx + semitones + NOTES.length) % NOTES.length];
  return next + suffix;
}

export function transposeText(text: string, semitones: number): string {
  return text.replace(/\b([A-Ga-g][b#]?(?:maj7|m7|maj|min7|min|m|dim|aug|sus2|sus4|7)?)/g, (match) =>
    transposeChord(match, semitones)
  );
}
