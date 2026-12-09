export function getMetronomeInterval(bpm: number): number {
  const safeBpm = Number.isFinite(bpm) && bpm >= 40 && bpm <= 300 ? bpm : 96;
  return 60_000 / safeBpm;
}

export function getMetronomeFrequency(beat: number): number {
  return beat % 4 === 0 ? 1320 : 880;
}
