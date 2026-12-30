/**
 * Public math facade. All EV, rebalance, and evaluation comments live in the
 * extracted helpers so each file stays readable and under the line budget.
 */
export { evaluate, evaluateLine, countScatters } from "./evaluate";
export { rawEV, theoreticalMaxExposure, freeSpinMultiplierAt } from "./ev";
export { rebalance, countPayUpdates } from "./rebalance";
export { simulate, measureLiveStats } from "./simulate";
export { executeSpin } from "./spinEngine";
export { PAYLINES, PAYLINE_POINTS, PAYLINE_COLORS } from "./paylines";
