import { z } from "zod";
import { BETS, RTP_MAX, RTP_MIN, VOLATILITY } from "./types";

export const spinSchema = z.object({
  bet: z.union([
    z.literal(0.2),
    z.literal(1),
    z.literal(5),
    z.literal(25),
  ]),
  turbo: z.boolean(),
  forceBonus: z.boolean().optional(),
});

export const rebalanceSchema = z.object({
  rtpTarget: z
    .number()
    .min(RTP_MIN)
    .max(RTP_MAX)
    .refine((v) => Math.abs(v * 2 - Math.round(v * 2)) < 1e-9, "RTP must step by 0.5"),
  volatility: z.enum(VOLATILITY),
});

export const simulateSchema = z.object({
  n: z.number().int().min(1_000).max(2_000_000).default(1_000_000),
});

export function isBet(value: number): value is (typeof BETS)[number] {
  return (BETS as readonly number[]).includes(value);
}
