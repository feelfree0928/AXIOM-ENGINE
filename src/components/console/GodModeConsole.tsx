"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import type { MathConfig, Volatility } from "@/lib/types";
import { ParSheet } from "./ParSheet";
import { QaOverride } from "./QaOverride";
import { RtpSlider } from "./RtpSlider";
import { StatChips } from "./StatChips";
import { VolatilityControl } from "./VolatilityControl";

type Props = {
  config: MathConfig | null;
  rtpDraft: number;
  volDraft: Volatility;
  locked: boolean;
  rebalancePhase: string | null;
  onRtp: (v: number) => void;
  onVol: (v: Volatility) => void;
  onRebalance: () => void;
  onForce: () => void;
};

export function GodModeConsole(props: Props) {
  const stats = props.config?.stats;
  return (
    <GlassCard ticks delay={120} className={`panel-rise space-y-5 p-5 ${props.locked ? "opacity-70" : ""}`}>
      <div>
        <div className="label-hud">GOD MODE</div>
        <h2 className="font-heading text-2xl">MATH TARGET</h2>
      </div>
      <RtpSlider value={props.rtpDraft} disabled={props.locked} onChange={props.onRtp} />
      <VolatilityControl value={props.volDraft} disabled={props.locked} onChange={props.onVol} />
      <StatChips
        hitFreq={stats?.hitFreq ?? 0}
        maxExposure={stats?.maxExposure ?? 0}
        houseEdge={stats?.houseEdge ?? 0}
      />
      <button
        type="button"
        aria-label="Rebalance math engine"
        disabled={props.locked}
        onClick={props.onRebalance}
        className="btn-pill w-full bg-gradient-to-r from-cyan-400/90 to-fuchsia-500/90 px-4 py-2.5 font-heading text-sm font-semibold text-black disabled:opacity-40"
      >
        {props.rebalancePhase ? props.rebalancePhase : "REBALANCE MATH ENGINE"}
      </button>
      <div className="divider-fade" />
      <ParSheet config={props.config} />
      <div className="divider-fade" />
      <QaOverride
        p3={stats?.scatterProb.p3 ?? 0}
        p4={stats?.scatterProb.p4 ?? 0}
        p5={stats?.scatterProb.p5 ?? 0}
        disabled={props.locked}
        onForce={props.onForce}
      />
    </GlassCard>
  );
}
