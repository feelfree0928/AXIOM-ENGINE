"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { Odometer } from "@/components/ui/Odometer";

type Props = { series: number[]; current: number; target: number };

export function SessionRtpChart({ series, current, target }: Props) {
  const w = 320;
  const h = 110;
  const max = Math.max(120, target + 20, ...series, 1);
  const min = 0;
  const pts = series.map((v, i) => {
    const x = series.length <= 1 ? 0 : (i / (series.length - 1)) * w;
    const y = h - ((v - min) / (max - min)) * h;
    return `${x},${y}`;
  });
  const targetY = h - ((target - min) / (max - min)) * h;
  const delta = current - target;
  return (
    <GlassCard delay={180} className="panel-rise p-4">
      <div className="label-hud">SESSION RTP</div>
      <div className="mt-1 flex items-end justify-between">
        <Odometer value={current} digits={2} suffix="%" className="stat-num text-white" />
        <span className={`rounded-full px-2 py-0.5 font-mono text-xs ${delta >= 0 ? "bg-emerald-400/10 text-emerald-300" : "bg-red-400/10 text-red-300"}`}>
          {delta >= 0 ? "+" : ""}
          {delta.toFixed(2)} vs target
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 h-28 w-full" role="img" aria-label="Rolling session RTP">
        <line x1="0" y1={targetY} x2={w} y2={targetY} stroke="#22d3ee" strokeDasharray="4 4" strokeWidth="1" />
        {pts.length > 1 && <polyline points={pts.join(" ")} fill="none" stroke="#e879f9" strokeWidth="2" />}
      </svg>
    </GlassCard>
  );
}
