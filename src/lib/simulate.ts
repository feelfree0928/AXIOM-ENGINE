import { evaluateMultFlat } from "./evaluate";
import { freeSpinMultiplierAt } from "./ev";
import { mulberry32, randomUint32 } from "./rng";
import { stripsToInt32 } from "./strips";
import type { MathConfig, SimStats } from "./types";

export type ProgressFn = (done: number, elapsedMs: number) => void;

/**
 * Allocation-free Monte Carlo. Strips live in Int32Array; the 15-cell grid is reused.
 * RTP is total return divided by paid spins (free-spin wins count, free-spin bets do not).
 */
export function simulate(
  config: MathConfig,
  n: number,
  onProgress?: ProgressFn,
  seed = randomUint32(),
): SimStats {
  const t0 = performance.now();
  const strips = stripsToInt32(config.strips);
  const lens = strips.map((s) => s.length);
  const grid = new Int32Array(15);
  const rand = mulberry32(seed >>> 0);

  let paid = 0;
  let totalReturn = 0;
  let hits = 0;
  let spinsSeen = 0;
  let maxWin = 0;
  let mean = 0;
  let m2 = 0;

  const spinOnce = (mult: number): { win: number; scatter: number } => {
    for (let reel = 0; reel < 5; reel += 1) {
      const stop = (rand() * lens[reel]) | 0;
      const strip = strips[reel];
      const len = lens[reel];
      grid[reel * 3] = strip[stop];
      grid[reel * 3 + 1] = strip[(stop + 1) % len];
      grid[reel * 3 + 2] = strip[(stop + 2) % len];
    }
    const result = evaluateMultFlat(grid, config.paytable);
    const win = Math.min(5000, result.total * mult);
    spinsSeen += 1;
    if (win > 0) hits += 1;
    if (win > maxWin) maxWin = win;
    return { win, scatter: result.scatter };
  };

  while (paid < n) {
    const base = spinOnce(1);
    let roundWin = base.win;
    if (base.scatter >= 3) {
      for (let i = 0; i < 10; i += 1) {
        roundWin += spinOnce(freeSpinMultiplierAt(i)).win;
      }
    }
    paid += 1;
    totalReturn += roundWin;
    const delta = roundWin - mean;
    mean += delta / paid;
    m2 += delta * (roundWin - mean);
    if (onProgress && paid % 50_000 === 0) onProgress(paid, performance.now() - t0);
  }

  const timeMs = performance.now() - t0;
  const certifiedRtp = (totalReturn / n) * 100;
  const variance = paid > 1 ? m2 / (paid - 1) : 0;
  return {
    certifiedRtp,
    hitFreq: (hits / spinsSeen) * 100,
    volIndex: Math.sqrt(variance),
    maxWin,
    timeMs,
    spins: n,
    validationPass: Math.abs(certifiedRtp - config.rtpTarget) <= 0.55,
  };
}

/** Short dry-run used after rebalance to refresh hit frequency and volatility. */
export function measureLiveStats(config: MathConfig): { hitFreq: number; volIndex: number } {
  const sample = simulate(config, 80_000, undefined, 0xc0ffee);
  return { hitFreq: sample.hitFreq, volIndex: sample.volIndex };
}
