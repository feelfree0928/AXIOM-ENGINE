import { rawEV } from "./ev";
import { rebalance } from "./rebalance";
import { PRESETS } from "./presets";
import { buildStrips } from "./strips";
import type { MathConfig } from "./types";

function blankConfig(): MathConfig {
  const preset = PRESETS.MED;
  return {
    reelWeights: preset.reelWeights.map((row) => row.slice()),
    strips: buildStrips(preset.reelWeights),
    paytable: {
      lines: preset.paytable.lines.map((row) => row.slice()),
      scatter: [...preset.paytable.scatter] as [number, number, number],
    },
    rtpTarget: 96.5,
    volatility: "MED",
    versionHash: "",
    lastEdited: new Date().toISOString(),
    stats: {
      rawEv: 0,
      hitFreq: 0,
      maxExposure: 0,
      volIndex: 0,
      houseEdge: 3.5,
      scatterProb: { p3: 0, p4: 0, p5: 0 },
    },
  };
}

/** Process-wide math singleton. Rebalance deep-clones before swapping. */
let current: MathConfig = rebalance(blankConfig(), 96.5, "MED");

export function getConfig(): MathConfig {
  return current;
}

export function getPublicConfig(): MathConfig {
  return structuredClone(current);
}

export function applyRebalance(rtpTarget: number, volatility: MathConfig["volatility"]): MathConfig {
  current = rebalance(current, rtpTarget, volatility);
  return getPublicConfig();
}

export function peekRawEv(): number {
  return rawEV(current).total * 100;
}
