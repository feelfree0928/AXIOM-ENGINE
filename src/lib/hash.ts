import { createHash } from "node:crypto";

export function sha256(input: string): string {
  return createHash("sha256").update(input).digest("hex");
}

export function canonicalConfigPayload(input: {
  reelWeights: number[][];
  paytable: unknown;
  rtpTarget: number;
  volatility: string;
}): string {
  return JSON.stringify({
    reelWeights: input.reelWeights,
    paytable: input.paytable,
    rtpTarget: input.rtpTarget,
    volatility: input.volatility,
  });
}

export function configHash(input: {
  reelWeights: number[][];
  paytable: unknown;
  rtpTarget: number;
  volatility: string;
}): string {
  return sha256(canonicalConfigPayload(input));
}

export function outcomeHash(grid: number[][], pays: unknown, nonce: string): string {
  return sha256(`${JSON.stringify(grid)}|${JSON.stringify(pays)}|${nonce}`);
}

export function truncateHash(hash: string, tail = 4): string {
  return `SHA-256 …${hash.slice(-tail)}`;
}
