import type { Paytable, Volatility } from "./types";

export type VolatilityPreset = {
  reelWeights: number[][];
  paytable: Paytable;
};

function cloneWeights(row: number[]): number[][] {
  return [row.slice(), row.slice(), row.slice(), row.slice(), row.slice()];
}

/** Weights sum to 64 so strip construction stays integer-clean. */
const LOW_WEIGHTS = [9, 9, 9, 9, 9, 2, 17];
const MED_WEIGHTS = [16, 14, 12, 10, 6, 2, 4];
const HIGH_WEIGHTS = [20, 15, 12, 8, 5, 1, 3];
const EXTREME_WEIGHTS = [24, 15, 10, 7, 5, 1, 2];

const LOW_PAYS: Paytable = {
  lines: [
    [1.4, 3.2, 7],
    [1.6, 3.6, 8],
    [1.8, 4.2, 10],
    [2.1, 5, 12],
    [2.4, 6, 15],
    [0, 0, 0],
    [3.5, 10, 28],
  ],
  scatter: [1.5, 6, 18],
};

const MED_PAYS: Paytable = {
  lines: [
    [2, 8, 25],
    [3, 12, 40],
    [5, 20, 70],
    [8, 30, 110],
    [12, 45, 160],
    [0, 0, 0],
    [20, 80, 400],
  ],
  scatter: [2, 10, 40],
};

const HIGH_PAYS: Paytable = {
  lines: [
    [0.2, 2, 14],
    [0.4, 4, 24],
    [0.8, 10, 55],
    [2, 24, 140],
    [6, 60, 320],
    [0, 0, 0],
    [18, 160, 900],
  ],
  scatter: [1.5, 8, 30],
};

const EXTREME_PAYS: Paytable = {
  lines: [
    [0, 0.3, 2],
    [0, 0.6, 4],
    [0, 1.5, 12],
    [0.15, 6, 50],
    [0.5, 30, 180],
    [0, 0, 0],
    [2, 90, 400],
  ],
  scatter: [1, 5, 20],
};

export const PRESETS: Record<Volatility, VolatilityPreset> = {
  LOW: { reelWeights: cloneWeights(LOW_WEIGHTS), paytable: LOW_PAYS },
  MED: { reelWeights: cloneWeights(MED_WEIGHTS), paytable: MED_PAYS },
  HIGH: { reelWeights: cloneWeights(HIGH_WEIGHTS), paytable: HIGH_PAYS },
  EXTREME: { reelWeights: cloneWeights(EXTREME_WEIGHTS), paytable: EXTREME_PAYS },
};

export function clonePaytable(paytable: Paytable): Paytable {
  return {
    lines: paytable.lines.map((row) => row.slice()),
    scatter: [paytable.scatter[0], paytable.scatter[1], paytable.scatter[2]],
  };
}

export function cloneWeightsGrid(weights: number[][]): number[][] {
  return weights.map((row) => row.slice());
}
