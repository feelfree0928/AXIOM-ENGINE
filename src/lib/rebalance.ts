import { configHash } from "./hash";
import { rawEV, theoreticalMaxExposure } from "./ev";
import { clonePaytable, cloneWeightsGrid, PRESETS } from "./presets";
import { measureLiveStats } from "./simulate";
import { buildStrips } from "./strips";
import { MAX_EXPOSURE, type MathConfig, type Paytable, type Volatility } from "./types";

function scaleLinePays(paytable: Paytable, factor: number, oaks: number[] = [0, 1, 2]): void {
  for (let symbol = 0; symbol < paytable.lines.length; symbol += 1) {
    for (const i of oaks) {
      paytable.lines[symbol][i] = Math.max(0, paytable.lines[symbol][i] * factor);
    }
  }
}

function clampExposure(paytable: Paytable): void {
  // Peak feature spin: five lines at the top pay, plus scatter 5, then free-spin x5.
  const cap = Math.max(0.1, (MAX_EXPOSURE / 5 - paytable.scatter[2]) / 5);
  for (const row of paytable.lines) {
    for (let i = 0; i < row.length; i += 1) {
      if (row[i] > cap) row[i] = cap;
    }
    if (row[1] < row[0]) row[1] = row[0];
    if (row[2] < row[1]) row[2] = row[1];
    if (row[1] > cap) row[1] = cap;
    if (row[2] > cap) row[2] = cap;
  }
}

function roundPays(paytable: Paytable): void {
  for (const row of paytable.lines) {
    for (let i = 0; i < row.length; i += 1) row[i] = Math.round(row[i] * 1000) / 1000;
  }
}

/**
 * Rescale line pays so theoretical RTP matches the slider target.
 * Scatter pays stay frozen. Solve:
 *   (k * lineEV + scatterEV) * (1 + P(trigger) * 30) = target
 * then clamp any feature-boosted exposure to 5000x and refresh the PAR stats.
 */
export function rebalance(
  current: MathConfig,
  targetRTP: number,
  volatility: Volatility,
): MathConfig {
  const preset = PRESETS[volatility];
  const next: MathConfig = {
    reelWeights: cloneWeightsGrid(preset.reelWeights),
    strips: buildStrips(preset.reelWeights),
    paytable: clonePaytable(preset.paytable),
    rtpTarget: targetRTP,
    volatility,
    versionHash: current.versionHash,
    lastEdited: new Date().toISOString(),
    stats: { ...current.stats },
  };

  const ev0 = rawEV(next);
  const featureFactor = 1 + ev0.trigger * 30;
  const targetUnit = targetRTP / 100;
  const desiredBase = targetUnit / featureFactor;
  const lineTarget = desiredBase - ev0.scatterEv;
  const k = ev0.lineEv > 0 ? Math.max(0.05, lineTarget / ev0.lineEv) : 1;
  scaleLinePays(next.paytable, k);
  clampExposure(next.paytable);
  roundPays(next.paytable);

  const ev1 = rawEV(next);
  if (ev1.total > 0) {
    const correction = targetUnit / ev1.total;
    if (Math.abs(correction - 1) > 0.002) {
      // Recover RTP on 3/4-oak first so the 5000x ceiling on 5-oak stays intact.
      scaleLinePays(next.paytable, correction, [0, 1]);
      clampExposure(next.paytable);
      roundPays(next.paytable);
    }
  }

  for (let i = 0; i < 4; i += 1) {
    const evn = rawEV(next);
    if (Math.abs(evn.total * 100 - targetRTP) <= 0.12) break;
    if (evn.total <= 0) break;
    scaleLinePays(next.paytable, targetUnit / evn.total);
    clampExposure(next.paytable);
    roundPays(next.paytable);
  }

  const ev = rawEV(next);
  const measured = measureLiveStats(next);
  next.stats = {
    rawEv: ev.total * 100,
    hitFreq: measured.hitFreq,
    maxExposure: Math.min(MAX_EXPOSURE, theoreticalMaxExposure(next.paytable)),
    volIndex: measured.volIndex,
    houseEdge: 100 - targetRTP,
    scatterProb: { p3: ev.p3, p4: ev.p4, p5: ev.p5 },
  };
  next.versionHash = configHash(next);
  return next;
}

export function countPayUpdates(before: Paytable, after: Paytable): number {
  let n = 0;
  for (let s = 0; s < after.lines.length; s += 1) {
    for (let i = 0; i < after.lines[s].length; i += 1) {
      if (before.lines[s][i] !== after.lines[s][i]) n += 1;
    }
  }
  return n;
}
