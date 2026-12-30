import { randomBytes } from "node:crypto";
import { outcomeHash } from "./hash";

/**
 * Server-only CSPRNG. Live game outcomes must never be drawn in the browser.
 * Each spin advances a hash-chain nonce so every result is independently auditable.
 */
let nonceCounter = 0;

export function randomUint32(): number {
  return randomBytes(4).readUInt32LE(0);
}

/** Uniform integer in [0, max) using rejection sampling to avoid modulo bias. */
export function randomIndex(max: number): number {
  if (max <= 0) throw new Error("max must be positive");
  const limit = Math.floor(0x1_0000_0000 / max) * max;
  let value = randomUint32();
  while (value >= limit) value = randomUint32();
  return value % max;
}

export function nextNonce(): string {
  nonceCounter += 1;
  return `${nonceCounter}:${randomBytes(16).toString("hex")}`;
}

export function hashOutcome(grid: number[][], pays: unknown, nonce: string): string {
  return outcomeHash(grid, pays, nonce);
}

/** Fast non-crypto PRNG for Monte Carlo validation only — never used for live spins. */
export function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
