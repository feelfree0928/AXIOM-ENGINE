"use client";

import { useEffect } from "react";
import { GodModeConsole } from "@/components/console/GodModeConsole";
import { SlotPanel } from "@/components/slot/SlotPanel";
import { TelemetryDeck } from "@/components/telemetry/TelemetryDeck";
import { FooterBar } from "@/components/ui/FooterBar";
import { HeaderBar } from "@/components/ui/HeaderBar";
import { ToastHost } from "@/components/ui/ToastHost";
import { useAxiom } from "@/hooks/useAxiom";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function ConsoleApp() {
  const axiom = useAxiom();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.code === "Space") {
        event.preventDefault();
        if (!axiom.locked) void axiom.spin(false);
      }
      if (event.key === "t" || event.key === "T") axiom.setTurbo((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [axiom]);

  return (
    <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-5">
      <ToastHost toasts={axiom.toast} />
      <HeaderBar latencyMs={axiom.latencyMs} configHash={axiom.config?.versionHash ?? ""} />
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SlotPanel
            grid={axiom.grid}
            spinning={axiom.spinning}
            turbo={axiom.turbo}
            muted={axiom.muted}
            bet={axiom.bet}
            autoLeft={axiom.autoLeft}
            freeSpins={axiom.freeSpins}
            multiplier={axiom.multiplier}
            pays={axiom.pays}
            totalMult={axiom.totalMult}
            hash={axiom.hash}
            spinCount={axiom.spinCount}
            volatility={axiom.config?.volatility ?? "MED"}
            reducedMotion={reducedMotion}
            onBet={axiom.setBet}
            onSpin={() => void axiom.spin(false)}
            onTurbo={() => axiom.setTurbo((v) => !v)}
            onMute={() => axiom.setMuted((v) => !v)}
            onAuto={(n) => axiom.setAutoLeft(n)}
            onStopAuto={() => axiom.setAutoLeft(0)}
          />
        </div>
        <div className="lg:col-span-5">
          <GodModeConsole
            config={axiom.config}
            rtpDraft={axiom.rtpDraft}
            volDraft={axiom.volDraft}
            locked={axiom.locked}
            rebalancePhase={axiom.rebalancePhase}
            onRtp={axiom.setRtpDraft}
            onVol={axiom.setVolDraft}
            onRebalance={() => void axiom.rebalance()}
            onForce={() => void axiom.spin(true)}
          />
        </div>
      </div>
      <TelemetryDeck
        rtpSeries={axiom.rtpSeries}
        sessionRtp={axiom.sessionRtp}
        target={axiom.config?.rtpTarget ?? 96.5}
        hist={axiom.hist}
        log={axiom.log}
        simRunning={axiom.simRunning}
        simProgress={axiom.simProgress}
        simStats={axiom.simStats}
        locked={axiom.locked}
        onSimulate={() => void axiom.runSim()}
      />
      <FooterBar />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#05060a]/90 p-3 backdrop-blur-xl lg:hidden">
        <button
          type="button"
          aria-label="Spin"
          disabled={axiom.spinning}
          onClick={() => void axiom.spin(false)}
          className="btn-pill w-full bg-gradient-to-r from-cyan-400 to-fuchsia-500 py-3 font-heading text-lg font-semibold text-black"
        >
          SPIN
        </button>
      </div>
    </div>
  );
}
