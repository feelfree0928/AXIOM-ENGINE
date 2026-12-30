"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";

const EDGES = [0, 0.5, 1, 2, 3, 5, 8, 12, 18, 25, 35, 50, 75, 100, 150, 220, 320, 500, 800, 1500, 5000];

export function bucketWins(mults: number[]): number[] {
  const counts = Array(20).fill(0) as number[];
  for (const m of mults) {
    if (m <= 0) continue;
    let i = 0;
    while (i < 19 && m >= EDGES[i + 1]) i += 1;
    counts[i] += 1;
  }
  return counts;
}

export function WinHistogram({ counts }: { counts: number[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...counts.map((c) => Math.log10(c + 1)));
  return (
    <GlassCard delay={240} className="panel-rise relative p-4">
      <div className="label-hud">WIN DISTRIBUTION</div>
      <div className="mt-4 flex h-28 items-end gap-1">
        {counts.map((count, i) => {
          const h = (Math.log10(count + 1) / max) * 100;
          const t = i / 19;
          return (
            <button
              key={EDGES[i]}
              type="button"
              aria-label={`Wins from ${EDGES[i]}x to ${EDGES[i + 1]}x: ${count}`}
              className="relative flex-1 rounded-t-sm"
              style={{
                height: `${Math.max(4, h)}%`,
                background: `linear-gradient(180deg, rgba(232,121,249,${0.35 + t * 0.6}), rgba(251,191,36,${0.8 - t * 0.3}))`,
                transition: "height 280ms ease",
              }}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            />
          );
        })}
      </div>
      {hover !== null && (
        <div className="absolute right-4 top-10 rounded-lg border border-white/10 bg-black/70 px-2 py-1 font-mono text-[11px] text-white/80">
          {EDGES[hover]}–{EDGES[hover + 1]}x · {counts[hover]}
        </div>
      )}
    </GlassCard>
  );
}
