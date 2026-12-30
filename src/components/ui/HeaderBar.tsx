"use client";

import { AxiomLogo } from "./AxiomLogo";

type Props = {
  latencyMs: number | null;
  configHash: string;
};

export function HeaderBar({ latencyMs, configHash }: Props) {
  return (
    <header className="panel-rise mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-3">
        <AxiomLogo />
        <div>
          <div className="font-heading text-lg tracking-[0.18em]">AXIOM ENGINE</div>
          <div className="label-hud">God Mode Slot Math Console</div>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] tracking-widest text-white/50">
          v0.9 DEMO
        </span>
      </div>
      <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[11px] tracking-widest text-emerald-200">
        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
        SERVER-AUTHORITATIVE • CSRNG SHA-256
      </div>
      <div className="flex items-center gap-3 font-mono text-xs text-white/60">
        <span className="rounded-full border border-white/10 px-2 py-1">
          {latencyMs === null ? "— ms" : `${latencyMs.toFixed(2)} ms`}
        </span>
        <span className="rounded-full border border-white/10 px-2 py-1">
          {configHash ? `${configHash.slice(0, 10)}…` : "hash —"}
        </span>
      </div>
    </header>
  );
}
