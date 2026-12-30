"use client";

import { BETS, type BetAmount } from "@/lib/types";

type Props = {
  bet: BetAmount;
  turbo: boolean;
  muted: boolean;
  spinning: boolean;
  autoLeft: number;
  freeSpins: number;
  onBet: (bet: BetAmount) => void;
  onSpin: () => void;
  onTurbo: () => void;
  onMute: () => void;
  onAuto: (n: number) => void;
  onStopAuto: () => void;
};

export function BetControls(props: Props) {
  const locked = props.spinning || props.freeSpins > 0;
  return (
    <div className="mt-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {BETS.map((chip) => (
          <button
            key={chip}
            type="button"
            aria-label={`Bet ${chip}`}
            disabled={locked}
            onClick={() => props.onBet(chip)}
            className={`btn-pill border px-3 py-1.5 font-mono text-sm ${
              props.bet === chip
                ? "border-cyan-300/60 bg-cyan-400/15 text-cyan-200"
                : "border-white/10 bg-white/5 text-white/70"
            } disabled:opacity-40`}
          >
            {chip.toFixed(2)}
          </button>
        ))}
        <button
          type="button"
          aria-label="Toggle turbo"
          aria-pressed={props.turbo}
          onClick={props.onTurbo}
          className={`btn-pill border px-3 py-1.5 text-xs tracking-widest ${
            props.turbo ? "border-fuchsia-300/50 bg-fuchsia-400/15 text-fuchsia-200" : "border-white/10 text-white/60"
          }`}
        >
          TURBO
        </button>
        <button
          type="button"
          aria-label={props.muted ? "Unmute" : "Mute"}
          aria-pressed={!props.muted}
          onClick={props.onMute}
          className="btn-pill border border-white/10 px-3 py-1.5 text-xs tracking-widest text-white/60"
        >
          {props.muted ? "MUTED" : "SOUND"}
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-label="Spin"
          disabled={props.spinning}
          onClick={props.onSpin}
          className="btn-pill min-w-[160px] bg-gradient-to-r from-cyan-400 to-fuchsia-500 px-8 py-3 font-heading text-lg font-semibold text-black disabled:opacity-50"
        >
          {props.freeSpins > 0 ? `FREE ${props.freeSpins}` : "SPIN"}
        </button>
        {props.autoLeft > 0 ? (
          <button
            type="button"
            aria-label="Stop autoplay"
            onClick={props.onStopAuto}
            className="btn-pill border border-amber-300/40 px-4 py-2 text-sm text-amber-200"
          >
            STOP AUTO ({props.autoLeft})
          </button>
        ) : (
          <>
            <button type="button" aria-label="Autoplay 10" disabled={locked} onClick={() => props.onAuto(10)} className="btn-pill border border-white/10 px-4 py-2 text-sm text-white/70 disabled:opacity-40">
              AUTO x10
            </button>
            <button type="button" aria-label="Autoplay 100" disabled={locked} onClick={() => props.onAuto(100)} className="btn-pill border border-white/10 px-4 py-2 text-sm text-white/70 disabled:opacity-40">
              AUTO x100
            </button>
          </>
        )}
      </div>
    </div>
  );
}
