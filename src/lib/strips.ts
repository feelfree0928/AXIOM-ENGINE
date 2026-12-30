import { STRIP_LENGTH, SYMBOL_COUNT } from "./types";

/**
 * Expand integer reel weights into a fixed-length strip.
 * Live spins and Monte Carlo both stop on these strips so the certified
 * frequencies match the PAR sheet the client sees.
 */
export function buildStrip(weights: number[], length = STRIP_LENGTH): number[] {
  const total = weights.reduce((sum, w) => sum + w, 0);
  if (total <= 0) throw new Error("reel weights must sum to a positive total");

  const raw = weights.map((w) => (w / total) * length);
  const counts = raw.map((v) => Math.floor(v));
  let remaining = length - counts.reduce((sum, n) => sum + n, 0);
  const order = raw
    .map((v, i) => ({ i, frac: v - Math.floor(v) }))
    .sort((a, b) => b.frac - a.frac);

  for (let k = 0; k < order.length && remaining > 0; k += 1) {
    counts[order[k].i] += 1;
    remaining -= 1;
  }

  const strip: number[] = [];
  for (let symbol = 0; symbol < SYMBOL_COUNT; symbol += 1) {
    for (let n = 0; n < counts[symbol]; n += 1) strip.push(symbol);
  }

  // Interleave symbols so a 3-window is not a solid block of one icon.
  const mixed: number[] = [];
  const buckets = Array.from({ length: SYMBOL_COUNT }, () => [] as number[]);
  for (const symbol of strip) buckets[symbol].push(symbol);
  let added = true;
  while (added) {
    added = false;
    for (let symbol = 0; symbol < SYMBOL_COUNT; symbol += 1) {
      const next = buckets[symbol].pop();
      if (next !== undefined) {
        mixed.push(next);
        added = true;
      }
    }
  }
  return mixed;
}

export function buildStrips(reelWeights: number[][]): number[][] {
  return reelWeights.map((weights) => buildStrip(weights));
}

export function windowAt(strip: number[], stop: number): [number, number, number] {
  const len = strip.length;
  return [strip[stop % len], strip[(stop + 1) % len], strip[(stop + 2) % len]];
}

export function stripsToInt32(strips: number[][]): Int32Array[] {
  return strips.map((strip) => Int32Array.from(strip));
}
