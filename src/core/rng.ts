// Deterministik, seed'li rastgele sayı üreteci (mulberry32).
// Durum tek bir sayı olduğu için BattleState kopyalanınca RNG de kopyalanır:
// aynı seed + aynı hamleler = aynı savaş. AI simülasyonu ve testler buna dayanır.

export function nextRandom(seed: number): [value: number, nextSeed: number] {
  const s = (seed + 0x6d2b79f5) | 0;
  let t = s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, s];
}

/** Durumu yerinde ilerleten yardımcı: { rng } alanı olan her nesneyle çalışır. */
export function rand(holder: { rng: number }): number {
  const [v, s] = nextRandom(holder.rng);
  holder.rng = s;
  return v;
}

export function randInt(holder: { rng: number }, min: number, max: number): number {
  return min + Math.floor(rand(holder) * (max - min + 1));
}

export function chance(holder: { rng: number }, p: number): boolean {
  return rand(holder) < p;
}

export function randomSeed(): number {
  return (Math.random() * 0xffffffff) | 0;
}
