import { applyRebalance, getConfig } from "../src/lib/config";
import { rawEV } from "../src/lib/ev";
import { simulate } from "../src/lib/simulate";
import type { Volatility } from "../src/lib/types";

function assertMonotone(label: string, lines: number[][]) {
  for (const row of lines) {
    if (row[1] + 1e-9 < row[0] || row[2] + 1e-9 < row[1]) {
      throw new Error(`${label} paytable is not monotone: ${row.join(",")}`);
    }
  }
}

function check(label: string, rtpTarget: number, volatility: Volatility, oneMillionGate: boolean) {
  const config = applyRebalance(rtpTarget, volatility);
  const analytic = rawEV(config).total * 100;
  const sim = simulate(config, 1_000_000, undefined, 0xa11ce);
  const long = simulate(config, 4_000_000, undefined, 0x51f15e);
  console.log(
    JSON.stringify(
      {
        label,
        rtpTarget,
        volatility,
        analytic: Number(analytic.toFixed(3)),
        certifiedRtp: Number(sim.certifiedRtp.toFixed(3)),
        longRtp: Number(long.certifiedRtp.toFixed(3)),
        hitFreq: Number(sim.hitFreq.toFixed(2)),
        volIndex: Number(sim.volIndex.toFixed(3)),
        maxWin: Number(sim.maxWin.toFixed(2)),
        maxExposure: Number(config.stats.maxExposure.toFixed(1)),
        timeMs: Math.round(sim.timeMs),
        hash: config.versionHash.slice(0, 12),
      },
      null,
      2,
    ),
  );
  if (Math.abs(analytic - rtpTarget) > 0.2) {
    throw new Error(`${label} analytic miss: ${analytic.toFixed(3)} vs ${rtpTarget}`);
  }
  if (oneMillionGate && Math.abs(sim.certifiedRtp - rtpTarget) > 0.2) {
    throw new Error(`${label} 1M RTP miss: ${sim.certifiedRtp.toFixed(3)} vs ${rtpTarget}`);
  }
  const longBand = volatility === "EXTREME" ? 0.7 : 0.3;
  if (Math.abs(long.certifiedRtp - rtpTarget) > longBand) {
    throw new Error(`${label} long RTP miss: ${long.certifiedRtp.toFixed(3)} vs ${rtpTarget}`);
  }
  if (sim.timeMs > 1500) {
    console.warn(`WARN ${label} simulate slower than 1.5s: ${sim.timeMs.toFixed(0)}ms`);
  }
  if (config.stats.maxExposure > 5000.01) {
    throw new Error(`${label} max exposure ${config.stats.maxExposure} exceeds 5000x`);
  }
  assertMonotone(label, config.paytable.lines);
  return sim;
}

const boot = getConfig();
console.log("boot hash", boot.versionHash.slice(0, 16), "analytic", rawEV(boot).total * 100);
const med = check("med-96.5", 96.5, "MED", true);
const low = check("low-94", 94, "LOW", true);
const high = check("high-96.5", 96.5, "HIGH", false);
const extreme = check("extreme-96.5", 96.5, "EXTREME", false);
if (!(low.volIndex < med.volIndex && med.volIndex < high.volIndex && high.volIndex < extreme.volIndex)) {
  throw new Error(
    `volatility ranking failed: LOW ${low.volIndex.toFixed(2)} MED ${med.volIndex.toFixed(2)} HIGH ${high.volIndex.toFixed(2)} EXTREME ${extreme.volIndex.toFixed(2)}`,
  );
}
console.log("SANITY PASS");
