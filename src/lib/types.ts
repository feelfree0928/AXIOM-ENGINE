export const SYMBOL_COUNT = 7;
export const REEL_COUNT = 5;
export const ROW_COUNT = 3;
export const STRIP_LENGTH = 64;
export const LINE_COUNT = 5;
export const MAX_EXPOSURE = 5000;
export const FREE_SPIN_AWARD = 10;
export const RTP_MIN = 85;
export const RTP_MAX = 98;
export const RTP_STEP = 0.5;

export const SYMBOL = {
  CIRCLE: 0,
  DIAMOND: 1,
  HEXAGON: 2,
  TRIANGLE: 3,
  SQUARE: 4,
  SCATTER: 5,
  WILD: 6,
} as const;

export type SymbolId = (typeof SYMBOL)[keyof typeof SYMBOL];

export const VOLATILITY = ["LOW", "MED", "HIGH", "EXTREME"] as const;
export type Volatility = (typeof VOLATILITY)[number];

export const BETS = [0.2, 1, 5, 25] as const;
export type BetAmount = (typeof BETS)[number];

export type Paytable = {
  /** Line pays for symbols 0-6 at 3/4/5 of a kind, in units of total bet. */
  lines: number[][];
  /** Scatter pays for 3/4/5 scatters, held fixed during RTP rescale. */
  scatter: [number, number, number];
};

export type MathStats = {
  rawEv: number;
  hitFreq: number;
  maxExposure: number;
  volIndex: number;
  houseEdge: number;
  scatterProb: { p3: number; p4: number; p5: number };
};

export type MathConfig = {
  reelWeights: number[][];
  strips: number[][];
  paytable: Paytable;
  rtpTarget: number;
  volatility: Volatility;
  versionHash: string;
  lastEdited: string;
  stats: MathStats;
};

export type LinePay = {
  line: number;
  symbol: number;
  count: number;
  mult: number;
};

export type EvalResult = {
  pays: LinePay[];
  scatterCount: number;
  scatterPay: number;
  lineMult: number;
  totalMult: number;
};

export type SpinResult = {
  grid: number[][];
  pays: LinePay[];
  totalMult: number;
  winAmount: number;
  outcomeHash: string;
  latencyMs: number;
  configHash: string;
  scatterCount: number;
  freeSpinsAwarded: number;
  freeSpinsRemaining: number;
  multiplier: number;
  isFreeSpin: boolean;
  bet: number;
  spinIndex: number;
  nonce: string;
};

export type SimStats = {
  certifiedRtp: number;
  hitFreq: number;
  volIndex: number;
  maxWin: number;
  timeMs: number;
  spins: number;
  validationPass: boolean;
};

export type SessionSpin = {
  spinIndex: number;
  bet: number;
  winAmount: number;
  totalMult: number;
  outcomeHash: string;
  latencyMs: number;
  isFreeSpin: boolean;
};
