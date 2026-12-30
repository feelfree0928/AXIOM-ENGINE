"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { bucketWins } from "@/components/telemetry/WinHistogram";
import { readSse } from "@/lib/sseClient";
import type { BetAmount, MathConfig, SessionSpin, SimStats, SpinResult, Volatility } from "@/lib/types";

const IDLE_GRID = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 0, 1],
  [2, 3, 4],
  [5, 6, 0],
];

function beep(muted: boolean) {
  if (muted || typeof window === "undefined") return;
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = 640;
  gain.gain.value = 0.03;
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.05);
}

export function useAxiom() {
  const [config, setConfig] = useState<MathConfig | null>(null);
  const [grid, setGrid] = useState<number[][]>(IDLE_GRID);
  const [bet, setBet] = useState<BetAmount>(1);
  const [turbo, setTurbo] = useState(false);
  const [muted, setMuted] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const [pays, setPays] = useState<SpinResult["pays"]>([]);
  const [totalMult, setTotalMult] = useState(0);
  const [hash, setHash] = useState<string | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [freeSpins, setFreeSpins] = useState(0);
  const [multiplier, setMultiplier] = useState(1);
  const [spinCount, setSpinCount] = useState(0);
  const [log, setLog] = useState<SessionSpin[]>([]);
  const [wins, setWins] = useState<number[]>([]);
  const [wagered, setWagered] = useState(0);
  const [returned, setReturned] = useState(0);
  const [rtpSeries, setRtpSeries] = useState<number[]>([]);
  const [rtpDraft, setRtpDraft] = useState(96.5);
  const [volDraft, setVolDraft] = useState<Volatility>("MED");
  const [rebalancePhase, setRebalancePhase] = useState<string | null>(null);
  const [simRunning, setSimRunning] = useState(false);
  const [simProgress, setSimProgress] = useState<string | null>(null);
  const [simStats, setSimStats] = useState<SimStats | null>(null);
  const [autoLeft, setAutoLeft] = useState(0);
  const [toast, setToast] = useState<{ id: number; text: string; tone: "ok" | "err" }[]>([]);
  const busy = useRef(false);
  const money = useRef({ wagered: 0, returned: 0 });

  const pushToast = useCallback((text: string, tone: "ok" | "err" = "ok") => {
    const id = Date.now();
    setToast((t) => [...t, { id, text, tone }]);
    window.setTimeout(() => setToast((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data: MathConfig) => {
        setConfig(data);
        setRtpDraft(data.rtpTarget);
        setVolDraft(data.volatility);
      })
      .catch(() => pushToast("Failed to load PAR sheet", "err"));
  }, [pushToast]);

  const applySpin = useCallback(
    (result: SpinResult) => {
      // Render-only: pays and totalMult come from the server payload.
      setGrid(result.grid);
      setPays(result.pays);
      setTotalMult(result.totalMult);
      setHash(result.outcomeHash);
      setLatencyMs(result.latencyMs);
      setFreeSpins(result.freeSpinsRemaining);
      setMultiplier(result.multiplier);
      setSpinCount(result.spinIndex);
      setLog((rows) =>
        [
          {
            spinIndex: result.spinIndex,
            bet: result.bet,
            winAmount: result.winAmount,
            totalMult: result.totalMult,
            outcomeHash: result.outcomeHash,
            latencyMs: result.latencyMs,
            isFreeSpin: result.isFreeSpin,
          },
          ...rows,
        ].slice(0, 15),
      );
      setWins((w) => [...w, result.totalMult].slice(-400));
      money.current.wagered += result.bet;
      money.current.returned += result.winAmount;
      setWagered(money.current.wagered);
      setReturned(money.current.returned);
      setRtpSeries((series) => {
        const rtp = money.current.wagered > 0 ? (money.current.returned / money.current.wagered) * 100 : 0;
        return [...series, rtp].slice(-200);
      });
    },
    [],
  );

  const spin = useCallback(
    async (forceBonus = false) => {
      if (busy.current) return;
      busy.current = true;
      setSpinning(true);
      setPays([]);
      setTotalMult(0);
      beep(muted);
      const minMs = turbo ? 280 : 720;
      const started = performance.now();
      try {
        const res = await fetch("/api/spin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bet, turbo, forceBonus }),
        });
        const data = (await res.json()) as SpinResult & { error?: string };
        if (!res.ok) throw new Error(data.error ?? "Spin failed");
        const wait = Math.max(0, minMs - (performance.now() - started));
        await new Promise((r) => setTimeout(r, wait));
        applySpin(data);
        if (data.freeSpinsAwarded > 0) pushToast("FREE SPINS — 10 awarded, multiplier ramps x1→x5");
      } catch (err) {
        pushToast(err instanceof Error ? err.message : "Spin failed", "err");
      } finally {
        setSpinning(false);
        busy.current = false;
      }
    },
    [applySpin, bet, muted, pushToast, turbo],
  );

  useEffect(() => {
    if (spinning) return;
    if (freeSpins > 0) {
      const t = window.setTimeout(() => void spin(false), turbo ? 350 : 700);
      return () => window.clearTimeout(t);
    }
    if (autoLeft > 0) {
      const t = window.setTimeout(() => {
        setAutoLeft((n) => n - 1);
        void spin(false);
      }, turbo ? 280 : 640);
      return () => window.clearTimeout(t);
    }
  }, [autoLeft, freeSpins, spin, spinning, turbo]);

  const rebalance = useCallback(async () => {
    setRebalancePhase("enumerating paytable…");
    try {
      const res = await fetch("/api/rebalance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rtpTarget: rtpDraft, volatility: volDraft }),
      });
      await readSse(res, (event, data) => {
        if (event === "phase") setRebalancePhase((data as { phase: string }).phase);
        if (event === "result") {
          const payload = data as { config: MathConfig; paysUpdated: number };
          setConfig(payload.config);
          pushToast(`Paytable rescaled to RTP ${payload.config.rtpTarget.toFixed(1)}% — ${payload.paysUpdated} pays updated`);
        }
      });
    } catch {
      pushToast("Rebalance failed", "err");
    } finally {
      setRebalancePhase(null);
    }
  }, [pushToast, rtpDraft, volDraft]);

  const runSim = useCallback(async () => {
    setSimRunning(true);
    setSimProgress("starting Monte Carlo…");
    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ n: 1_000_000 }),
      });
      await readSse(res, (event, data) => {
        if (event === "progress") setSimProgress((data as { label: string }).label);
        if (event === "result") setSimStats(data as SimStats);
      });
    } catch {
      pushToast("Simulation failed", "err");
    } finally {
      setSimRunning(false);
    }
  }, [pushToast]);

  const sessionRtp = wagered > 0 ? (returned / wagered) * 100 : 0;
  const hist = useMemo(() => bucketWins(wins), [wins]);
  const locked = spinning || rebalancePhase !== null || simRunning;

  return {
    config, grid, bet, turbo, muted, spinning, pays, totalMult, hash, latencyMs,
    freeSpins, multiplier, spinCount, log, rtpSeries, sessionRtp, hist, rtpDraft, volDraft,
    rebalancePhase, simRunning, simProgress, simStats, autoLeft, toast, locked,
    setBet, setTurbo, setMuted, setRtpDraft, setVolDraft, setAutoLeft, spin, rebalance, runSim,
  };
}
