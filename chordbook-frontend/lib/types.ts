export type ID = number;

export type StrapiImage = { id: ID; url: string; formats?: Record<string, unknown> };

export type Artist = { id: ID; name: string; country?: string | null };
export type Genre = { id: ID; name: string };
export type Album = { id: ID; title: string; year?: number | null };

export type Song = {
  id: ID;
  title: string;
  lyricsMd?: string | null;
  chords?: { index: number; chord: string }[] | null;
  key?: string | null;
  bpm?: number | null;
  artist?: Artist | null;
  genre?: Genre | null;
  album?: Album | null;
  publishedAt?: string | null;
};
