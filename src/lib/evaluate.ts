import { PAYLINES } from "./paylines";
import { SYMBOL, type EvalResult, type LinePay, type Paytable } from "./types";

function lineSymbols(grid: number[][], line: readonly number[]): number[] {
  return [grid[0][line[0]], grid[1][line[1]], grid[2][line[2]], grid[3][line[3]], grid[4][line[4]]];
}

/**
 * Left-to-right line award. Wilds substitute for paying icons; scatters break the run.
 * Five wilds pay the wild row of the paytable.
 */
export function evaluateLine(symbols: number[], paytable: Paytable): Omit<LinePay, "line"> | null {
  let target = -1;
  for (const symbol of symbols) {
    if (symbol === SYMBOL.SCATTER) break;
    if (symbol !== SYMBOL.WILD) {
      target = symbol;
      break;
    }
  }
  if (target < 0) target = SYMBOL.WILD;

  let count = 0;
  for (const symbol of symbols) {
    if (symbol === SYMBOL.SCATTER) break;
    if (symbol === target || symbol === SYMBOL.WILD) count += 1;
    else break;
  }
  if (count < 3) return null;
  const mult = paytable.lines[target]?.[count - 3] ?? 0;
  if (mult <= 0) return null;
  return { symbol: target, count, mult };
}

export function countScatters(grid: number[][]): number {
  let count = 0;
  for (let reel = 0; reel < 5; reel += 1) {
    for (let row = 0; row < 3; row += 1) {
      if (grid[reel][row] === SYMBOL.SCATTER) count += 1;
    }
  }
  return count;
}

export function scatterPayFor(count: number, paytable: Paytable): number {
  if (count >= 5) return paytable.scatter[2];
  if (count === 4) return paytable.scatter[1];
  if (count === 3) return paytable.scatter[0];
  return 0;
}

/** Full spin evaluation used by the live API. The client never runs this. */
export function evaluate(grid: number[][], paytable: Paytable): EvalResult {
  const pays: LinePay[] = [];
  let lineMult = 0;
  for (let line = 0; line < PAYLINES.length; line += 1) {
    const hit = evaluateLine(lineSymbols(grid, PAYLINES[line]), paytable);
    if (!hit) continue;
    pays.push({ line, ...hit });
    lineMult += hit.mult;
  }
  const scatterCount = countScatters(grid);
  const scatterPay = scatterPayFor(scatterCount, paytable);
  return {
    pays,
    scatterCount,
    scatterPay,
    lineMult,
    totalMult: lineMult + scatterPay,
  };
}

/** Allocation-light multiplier used inside the Monte Carlo loop. */
export function evaluateMultFlat(grid: Int32Array, paytable: Paytable): { total: number; scatter: number } {
  let lineMult = 0;
  for (let line = 0; line < PAYLINES.length; line += 1) {
    const rows = PAYLINES[line];
    const symbols = [
      grid[rows[0]],
      grid[3 + rows[1]],
      grid[6 + rows[2]],
      grid[9 + rows[3]],
      grid[12 + rows[4]],
    ];
    const hit = evaluateLine(symbols, paytable);
    if (hit) lineMult += hit.mult;
  }
  let scatter = 0;
  for (let i = 0; i < 15; i += 1) if (grid[i] === SYMBOL.SCATTER) scatter += 1;
  return { total: lineMult + scatterPayFor(scatter, paytable), scatter };
}

export function gridFromStops(strips: number[][], stops: number[]): number[][] {
  return strips.map((strip, reel) => {
    const stop = stops[reel];
    const len = strip.length;
    return [strip[stop % len], strip[(stop + 1) % len], strip[(stop + 2) % len]];
  });
}
