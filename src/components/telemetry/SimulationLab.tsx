"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import type { SimStats } from "@/lib/types";

type Props = {
  running: boolean;
  progress: string | null;
  stats: SimStats | null;
  disabled: boolean;
  onRun: () => void;
};

export function SimulationLab({ running, progress, stats, disabled, onRun }: Props) {
  return (
    <GlassCard delay={300} className="panel-rise p-4">
      <div className="label-hud">SIMULATION LAB</div>
      <button
        type="button"
        aria-label="Simulate 1,000,000 spins"
        disabled={disabled || running}
        onClick={onRun}
        className="btn-pill mt-3 w-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-2 text-sm text-cyan-100 disabled:opacity-40"
      >
        {running ? progress ?? "SIMULATING…" : "SIMULATE 1,000,000 SPINS"}
      </button>
      {stats && (
        <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs text-white/70">
          <div>Certified RTP <span className="block text-base text-white">{stats.certifiedRtp.toFixed(3)}%</span></div>
          <div>Hit Freq <span className="block text-base text-white">{stats.hitFreq.toFixed(2)}%</span></div>
          <div>Volatility Index <span className="block text-base text-white">{stats.volIndex.toFixed(3)}</span></div>
          <div>Max Win <span className="block text-base text-white">{stats.maxWin.toFixed(2)}x</span></div>
          <div>Time <span className="block text-base text-white">{Math.round(stats.timeMs)} ms</span></div>
          <div className={`self-end rounded-full px-2 py-1 text-[11px] ${stats.validationPass ? "bg-emerald-400/10 text-emerald-300" : "bg-red-400/10 text-red-300"}`}>
            {stats.validationPass ? "VALIDATION PASS ✓ (GenieJl interface ready)" : "VALIDATION DRIFT"}
          </div>
        </div>
      )}
    </GlassCard>
  );
}
