import type { SessionSpin } from "./types";

export type SessionState = {
  spinIndex: number;
  freeSpinsRemaining: number;
  freeSpinIndex: number;
  lastBet: number;
  history: SessionSpin[];
};

const session: SessionState = {
  spinIndex: 0,
  freeSpinsRemaining: 0,
  freeSpinIndex: 0,
  lastBet: 1,
  history: [],
};

export function getSession(): SessionState {
  return session;
}

export function recordSpin(entry: SessionSpin): void {
  session.spinIndex = entry.spinIndex;
  session.history.unshift(entry);
  if (session.history.length > 200) session.history.length = 200;
}

export function sessionSnapshot(): {
  spinIndex: number;
  freeSpinsRemaining: number;
  history: SessionSpin[];
} {
  return {
    spinIndex: session.spinIndex,
    freeSpinsRemaining: session.freeSpinsRemaining,
    history: session.history.slice(0, 15),
  };
}
