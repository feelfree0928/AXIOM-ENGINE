"use client";

import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import type { SessionSpin } from "@/lib/types";

export function SpinLog({ rows }: { rows: SessionSpin[] }) {
  return (
    <GlassCard delay={360} className="panel-rise overflow-hidden p-4">
      <div className="label-hud mb-3">SPIN LOG</div>
      <div className="overflow-x-auto">
        <table className="w-full text-left font-mono text-xs">
          <thead className="text-white/35">
            <tr>
              <th className="pb-2 font-medium">#</th>
              <th className="pb-2 font-medium">BET</th>
              <th className="pb-2 font-medium">WIN x</th>
              <th className="pb-2 font-medium">HASH</th>
              <th className="pb-2 font-medium">LAT ms</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <motion.tr
                key={row.spinIndex}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="border-t border-white/5"
              >
                <td className="py-1.5 text-white/70">{row.spinIndex}</td>
                <td className="py-1.5">{row.bet.toFixed(2)}</td>
                <td className={`py-1.5 ${row.totalMult > 0 ? "text-amber-300" : "text-white/50"}`}>{row.totalMult.toFixed(2)}</td>
                <td className="py-1.5 text-white/45">…{row.outcomeHash.slice(-6)}</td>
                <td className="py-1.5 text-cyan-200/80">{row.latencyMs.toFixed(2)}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}
