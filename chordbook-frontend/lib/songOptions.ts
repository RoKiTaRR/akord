const KEY_ROOTS = [
  { value: 'C', label: 'C', note: 'C' },
  { value: 'C_sharp', label: 'C#', note: 'C#' },
  { value: 'D', label: 'D', note: 'D' },
  { value: 'D_sharp', label: 'D#', note: 'D#' },
  { value: 'E', label: 'E', note: 'E' },
  { value: 'F', label: 'F', note: 'F' },
  { value: 'F_sharp', label: 'F#', note: 'F#' },
  { value: 'G', label: 'G', note: 'G' },
  { value: 'G_sharp', label: 'G#', note: 'G#' },
  { value: 'A', label: 'A', note: 'A' },
  { value: 'A_sharp', label: 'A#', note: 'A#' },
  { value: 'B', label: 'B', note: 'B' },
] as const;

export const SONG_KEYS = [
  ...KEY_ROOTS,
  ...KEY_ROOTS.map(({ value, label, note }) => ({
    value: `${value}_minor`,
    label: `${label}m`,
    note,
    mode: 'minor' as const,
  })),
] as const;

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function getQuickChords(key: string): string[] {
  const isMinor = key.endsWith('_minor');
  const keyRoot = isMinor ? key.slice(0, -6) : key;
  const root = keyRoot.replace('_sharp', '#');
  const rootIndex = NOTES.indexOf(root);

  if (rootIndex < 0) return [];

  const intervals = isMinor ? [0, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9];
  const qualities = isMinor
    ? ['m', '', 'm', '', '', '']
    : ['', 'm', 'm', '', '', 'm'];

  return intervals.map(
    (interval, index) => `${NOTES[(rootIndex + interval) % NOTES.length]}${qualities[index]}`
  );
}

export function getSongKeyLabel(key: string): string {
  return SONG_KEYS.find((songKey) => songKey.value === key)?.label ??
    key.replace('_sharp', '#').replace('_minor', 'm');
}

export const BPM_OPTIONS = [
  40, 50, 60, 70, 80, 90, 96, 100, 110, 120, 130, 140, 150, 160, 170, 180,
  190, 200, 220, 240, 260, 280, 300,
];
