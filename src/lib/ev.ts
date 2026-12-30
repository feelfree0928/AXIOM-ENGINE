import { evaluateLine, scatterPayFor } from "./evaluate";
import { PAYLINES } from "./paylines";
import { SYMBOL, type MathConfig, type Paytable } from "./types";

const FREE_SPIN_MULTIPLIERS = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5];

export function freeSpinMultiplierSum(): number {
  return FREE_SPIN_MULTIPLIERS.reduce((sum, m) => sum + m, 0);
}

export function freeSpinMultiplierAt(index: number): number {
  return FREE_SPIN_MULTIPLIERS[Math.min(index, FREE_SPIN_MULTIPLIERS.length - 1)] ?? 5;
}

function marginals(strip: number[]): number[] {
  const counts = Array(7).fill(0) as number[];
  for (const symbol of strip) counts[symbol] += 1;
  return counts.map((c) => c / strip.length);
}

/**
 * Expected pay of one line.
 * Each reel contributes a single window cell, and reels stop independently,
 * so we enumerate every 5-symbol combination weighted by strip frequencies.
 * 7^5 = 16,807 boards — cheap and exact for the line itself.
 */
export function lineExpectedValue(strips: number[][], paytable: Paytable): number {
  const p = strips.map(marginals);
  let ev = 0;
  for (let a = 0; a < 7; a += 1) {
    for (let b = 0; b < 7; b += 1) {
      for (let c = 0; c < 7; c += 1) {
        for (let d = 0; d < 7; d += 1) {
          for (let e = 0; e < 7; e += 1) {
            const hit = evaluateLine([a, b, c, d, e], paytable);
            if (!hit) continue;
            ev += p[0][a] * p[1][b] * p[2][c] * p[3][d] * p[4][e] * hit.mult;
          }
        }
      }
    }
  }
  return ev;
}

/** Per-reel scatter-count distribution from every strip stop's 3-window. */
function reelScatterDist(strip: number[]): [number, number, number, number] {
  const dist: [number, number, number, number] = [0, 0, 0, 0];
  const len = strip.length;
  for (let stop = 0; stop < len; stop += 1) {
    let n = 0;
    for (let row = 0; row < 3; row += 1) {
      if (strip[(stop + row) % len] === SYMBOL.SCATTER) n += 1;
    }
    dist[Math.min(n, 3)] += 1;
  }
  return [dist[0] / len, dist[1] / len, dist[2] / len, dist[3] / len];
}

function convolveScatter(strips: number[][]): number[] {
  let dist = [1];
  for (const strip of strips) {
    const reel = reelScatterDist(strip);
    const next = Array(dist.length + 3).fill(0) as number[];
    for (let i = 0; i < dist.length; i += 1) {
      for (let k = 0; k < 4; k += 1) next[i + k] += dist[i] * reel[k];
    }
    dist = next;
  }
  return dist;
}

export function scatterStats(strips: number[][], paytable: Paytable): {
  ev: number;
  trigger: number;
  p3: number;
  p4: number;
  p5: number;
} {
  const dist = convolveScatter(strips);
  let ev = 0;
  let p3 = 0;
  let p4 = 0;
  let p5 = 0;
  for (let n = 0; n < dist.length; n += 1) {
    ev += dist[n] * scatterPayFor(n, paytable);
    if (n === 3) p3 = dist[n];
    else if (n === 4) p4 = dist[n];
    else if (n >= 5) p5 += dist[n];
  }
  return { ev, trigger: p3 + p4 + p5, p3, p4, p5 };
}

/**
 * Theoretical return per paid spin, in units of bet.
 * Linearity lets us add the five line EVs even though lines share cells.
 * Free-spin EV = P(3+ scatters) * base EV * sum of the x1→x5 ramp.
 * Scatter pays stay fixed; only line pays are later rescaled.
 */
export function rawEV(config: Pick<MathConfig, "strips" | "paytable">): {
  total: number;
  lineEv: number;
  scatterEv: number;
  trigger: number;
  p3: number;
  p4: number;
  p5: number;
} {
  const singleLine = lineExpectedValue(config.strips, config.paytable);
  const lineEv = singleLine * PAYLINES.length;
  const scatter = scatterStats(config.strips, config.paytable);
  const base = lineEv + scatter.ev;
  const total = base * (1 + scatter.trigger * freeSpinMultiplierSum());
  return {
    total,
    lineEv,
    scatterEv: scatter.ev,
    trigger: scatter.trigger,
    p3: scatter.p3,
    p4: scatter.p4,
    p5: scatter.p5,
  };
}

/** Uncapped peak: five top line hits + scatter 5, then the free-spin x5 ceiling. */
export function theoreticalMaxExposure(paytable: Paytable): number {
  let maxLine = 0;
  for (const row of paytable.lines) maxLine = Math.max(maxLine, row[2] ?? 0);
  const base = maxLine * PAYLINES.length + paytable.scatter[2];
  return base * 5;
}
