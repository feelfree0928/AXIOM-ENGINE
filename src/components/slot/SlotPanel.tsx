"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import type { BetAmount, LinePay } from "@/lib/types";
import { BetControls } from "./BetControls";
import { BigWinFx } from "./BigWinFx";
import { OutcomeStrip } from "./OutcomeStrip";
import { PaylineOverlay } from "./PaylineOverlay";
import { ReelColumn } from "./ReelColumn";
import { WinBanner } from "./WinBanner";

type Props = {
  grid: number[][];
  spinning: boolean;
  turbo: boolean;
  muted: boolean;
  bet: BetAmount;
  autoLeft: number;
  freeSpins: number;
  multiplier: number;
  pays: LinePay[];
  totalMult: number;
  hash: string | null;
  spinCount: number;
  volatility: string;
  reducedMotion: boolean;
  onBet: (bet: BetAmount) => void;
  onSpin: () => void;
  onTurbo: () => void;
  onMute: () => void;
  onAuto: (n: number) => void;
  onStopAuto: () => void;
};

export function SlotPanel(props: Props) {
  const winningLines = props.pays.map((p) => p.line);
  const winRows = [new Set<number>(), new Set<number>(), new Set<number>(), new Set<number>(), new Set<number>()];
  // Winning rows are derived from server paylines only — the client never scores the grid.
  for (const pay of props.pays) {
    const rows = [
      [1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0],
      [2, 2, 2, 2, 2],
      [0, 1, 2, 1, 0],
      [2, 1, 0, 1, 2],
    ][pay.line];
    for (let reel = 0; reel < pay.count; reel += 1) winRows[reel].add(rows[reel]);
  }
  const big = props.totalMult >= 50;
  const free = props.freeSpins > 0;

  return (
    <GlassCard
      ticks
      delay={60}
      className={`panel-rise relative overflow-hidden p-5 ${free ? "shadow-[0_0_40px_rgba(167,139,250,0.28)]" : ""}`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="label-hud">Cabinet</div>
          <h2 className="font-heading text-2xl tracking-wide">NEON HARVEST</h2>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] tracking-widest text-white/50">
          THEME: PROGRAMMER ART (art-decoupled engine)
        </span>
      </div>
      {free && (
        <div className="mb-3 rounded-full border border-violet-300/30 bg-violet-400/10 px-3 py-1 text-center text-xs tracking-[0.2em] text-violet-200">
          FREE SPINS · GLOBAL MULT x{props.multiplier}
        </div>
      )}
      <div className="relative mx-auto flex w-fit gap-2 rounded-2xl border border-white/10 bg-black/25 p-3">
        {props.grid.map((col, reel) => (
          <ReelColumn
            key={reel}
            symbols={col}
            spinning={props.spinning}
            turbo={props.turbo}
            winningRows={props.spinning ? new Set() : winRows[reel]}
            delayMs={props.spinning ? 0 : reel * 120}
          />
        ))}
        {!props.spinning && <PaylineOverlay winningLines={winningLines} />}
        <WinBanner mult={props.totalMult} visible={!props.spinning} big={big} />
        <BigWinFx active={!props.spinning && big && !props.reducedMotion} shake={big && props.volatility === "EXTREME" && !props.reducedMotion} />
      </div>
      <OutcomeStrip hash={props.hash} spinCount={props.spinCount} />
      <BetControls
        bet={props.bet}
        turbo={props.turbo}
        muted={props.muted}
        spinning={props.spinning}
        autoLeft={props.autoLeft}
        freeSpins={props.freeSpins}
        onBet={props.onBet}
        onSpin={props.onSpin}
        onTurbo={props.onTurbo}
        onMute={props.onMute}
        onAuto={props.onAuto}
        onStopAuto={props.onStopAuto}
      />
    </GlassCard>
  );
}
