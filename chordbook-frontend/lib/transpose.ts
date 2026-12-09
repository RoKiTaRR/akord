import type { Language } from './i18n';

const SHARP_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT_NOTES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const NOTE_PATTERN = '[A-G](?:#|b)?';
const QUALITY_PATTERN = '(?:maj7|maj|min7|min|m7|m|dim|aug|sus2|sus4|add9|7|6)?';
const CHORD_PATTERN = `${NOTE_PATTERN}${QUALITY_PATTERN}(?:/${NOTE_PATTERN})?`;
const CHORD_TOKEN = new RegExp(`^${CHORD_PATTERN}$`);
const CHORD_IN_TEXT = new RegExp(`(^|[\\s(])(${CHORD_PATTERN})(?=$|[\\s),.:;])`, 'g');
const SECTION_LABEL = /^(Verse|Chorus|Bridge|Intro|Outro|Куплет|Приспів|Бридж|Вступ|Фінал|Аутро)(?:\s+(\d+))?$/iu;
const SECTION_TYPES: Record<string, 'verse' | 'chorus' | 'bridge' | 'intro' | 'outro'> = {
  verse: 'verse',
  куплет: 'verse',
  chorus: 'chorus',
  приспів: 'chorus',
  bridge: 'bridge',
  бридж: 'bridge',
  intro: 'intro',
  вступ: 'intro',
  outro: 'outro',
  фінал: 'outro',
  аутро: 'outro',
};
const SECTION_NAMES: Record<Language, Record<'verse' | 'chorus' | 'bridge' | 'intro' | 'outro', string>> = {
  uk: {
    verse: 'Куплет',
    chorus: 'Приспів',
    bridge: 'Бридж',
    intro: 'Вступ',
    outro: 'Фінал',
  },
  en: {
    verse: 'Verse',
    chorus: 'Chorus',
    bridge: 'Bridge',
    intro: 'Intro',
    outro: 'Outro',
  },
};

export function isChordToken(token: string): boolean {
  return CHORD_TOKEN.test(token);
}
function transposeNote(note: string, semitones: number, useFlats: boolean): string {
  let noteIndex = SHARP_NOTES.indexOf(note);
  if (noteIndex < 0) noteIndex = FLAT_NOTES.indexOf(note);
  if (noteIndex < 0) return note;

  const nextIndex = ((noteIndex + semitones) % 12 + 12) % 12;
  return (useFlats ? FLAT_NOTES : SHARP_NOTES)[nextIndex];
}

export function transposeChord(chord: string, semitones: number): string {
  if (!isChordToken(chord)) return chord;

  const match = chord.match(/^([A-G](?:#|b)?)(.*?)(?:\/([A-G](?:#|b)?))?$/);
  if (!match) return chord;

  const [, root, quality, bass] = match;
  const useFlats = chord.includes('b');
  const transposedRoot = transposeNote(root, semitones, useFlats);
  const transposedBass = bass ? `/${transposeNote(bass, semitones, useFlats)}` : '';

  return `${transposedRoot}${quality}${transposedBass}`;
}

export function transposeText(text: string, semitones: number): string {
  const chordProText = text.replace(/\[([^\]]+)\]/g, (match, chord: string) =>
    isChordToken(chord) ? `[${transposeChord(chord, semitones)}]` : match
  );

  return chordProText
    .split(/(\r?\n)/)
    .map((line, index) => {
      if (index % 2 === 1) return line;

      const tokens = line.trim().split(/\s+/).filter(Boolean);
      if (tokens.length === 0 || !tokens.every(isChordToken)) return line;

      return line.replace(/\S+/g, (chord) => transposeChord(chord, semitones));
    })
    .join('');
}

export function decorateLyrics(markdown?: string | null, language: Language = 'uk'): string {
  if (!markdown) return '';

  return markdown
    .replace(/\\n/g, '\n')
    .replace(/\r\n/g, '\n')
    .replace(/^[ \t]*\[([^\]\r\n]+)\][ \t]*$/gm, (line, label: string) => {
      const match = label.trim().match(SECTION_LABEL);
      if (!match) return line;
      const [, sourceName, number] = match;
      const sectionType = SECTION_TYPES[sourceName.toLowerCase()];
      const localizedName = SECTION_NAMES[language][sectionType];
      return `# ${localizedName}${number ? ` ${number}` : ''}`;
    }
    )
    .replace(/\[([^\]]+)\]/g, (match, chord: string) =>
      isChordToken(chord) ? `<span class="chord-token">${chord}</span>` : match
    )
    .replace(
      /<span class="chord-token">([^<]+)<\/span>(\S+)/g,
      '<span class="chord-placement"><span class="chord-token">$1</span><span class="chord-syllable">$2</span></span>'
    )
    .replace(
    CHORD_IN_TEXT,
    (match, prefix: string, chord: string) =>
      isChordToken(chord) ? `${prefix}<span class="chord-token">${chord}</span>` : match
    );
}
