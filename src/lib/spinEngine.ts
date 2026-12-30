import { getConfig } from "./config";
import { evaluate, gridFromStops } from "./evaluate";
import { freeSpinMultiplierAt } from "./ev";
import { hashOutcome, nextNonce, randomIndex } from "./rng";
import { getSession, recordSpin } from "./session";
import { SYMBOL, type BetAmount, type SpinResult } from "./types";

function drawGrid(strips: number[][]): number[][] {
  const stops = strips.map((strip) => randomIndex(strip.length));
  return gridFromStops(strips, stops);
}

/** QA cheat: plant three scatters so the bonus path can be demonstrated on demand. */
function forceScatterGrid(grid: number[][]): number[][] {
  const next = grid.map((col) => col.slice());
  next[0][1] = SYMBOL.SCATTER;
  next[1][1] = SYMBOL.SCATTER;
  next[2][1] = SYMBOL.SCATTER;
  return next;
}

/**
 * Authoritative spin. The browser only renders this payload and must never
 * recompute pays, scatters, or free-spin awards.
 */
export function executeSpin(bet: BetAmount, forceBonus: boolean): SpinResult {
  const t0 = performance.now();
  const config = getConfig();
  const session = getSession();
  const isFreeSpin = session.freeSpinsRemaining > 0;
  const multiplier = isFreeSpin ? freeSpinMultiplierAt(session.freeSpinIndex) : 1;
  const stake = isFreeSpin ? 0 : bet;

  let grid = drawGrid(config.strips);
  if (forceBonus && !isFreeSpin) grid = forceScatterGrid(grid);

  const evaluated = evaluate(grid, config.paytable);
  const totalMult = Math.min(5000, evaluated.totalMult * multiplier);
  const winAmount = Math.round(bet * totalMult * 100) / 100;

  let awarded = 0;
  if (!isFreeSpin && evaluated.scatterCount >= 3) {
    awarded = 10;
    session.freeSpinsRemaining = 10;
    session.freeSpinIndex = 0;
  } else if (isFreeSpin) {
    session.freeSpinsRemaining -= 1;
    session.freeSpinIndex += 1;
    if (session.freeSpinsRemaining === 0) session.freeSpinIndex = 0;
  }

  session.lastBet = bet;
  const spinIndex = session.spinIndex + 1;
  const nonce = nextNonce();
  const pays = evaluated.pays;
  const outcomeHash = hashOutcome(grid, { pays, totalMult, scatterCount: evaluated.scatterCount }, nonce);
  const latencyMs = Math.round((performance.now() - t0) * 100) / 100;

  recordSpin({
    spinIndex,
    bet: stake,
    winAmount,
    totalMult,
    outcomeHash,
    latencyMs,
    isFreeSpin,
  });

  return {
    grid,
    pays,
    totalMult,
    winAmount,
    outcomeHash,
    latencyMs,
    configHash: config.versionHash,
    scatterCount: evaluated.scatterCount,
    freeSpinsAwarded: awarded,
    freeSpinsRemaining: session.freeSpinsRemaining,
    multiplier,
    isFreeSpin,
    bet: stake,
    spinIndex,
    nonce,
  };
}
