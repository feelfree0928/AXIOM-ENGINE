"use client";

import type { SessionSpin, SimStats } from "@/lib/types";
import { SessionRtpChart } from "./SessionRtpChart";
import { SimulationLab } from "./SimulationLab";
import { SpinLog } from "./SpinLog";
import { WinHistogram } from "./WinHistogram";

type Props = {
  rtpSeries: number[];
  sessionRtp: number;
  target: number;
  hist: number[];
  log: SessionSpin[];
  simRunning: boolean;
  simProgress: string | null;
  simStats: SimStats | null;
  locked: boolean;
  onSimulate: () => void;
};

export function TelemetryDeck(props: Props) {
  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-3">
      <SessionRtpChart series={props.rtpSeries} current={props.sessionRtp} target={props.target} />
      <WinHistogram counts={props.hist} />
      <SimulationLab
        running={props.simRunning}
        progress={props.simProgress}
        stats={props.simStats}
        disabled={props.locked}
        onRun={props.onSimulate}
      />
      <div className="lg:col-span-3">
        <SpinLog rows={props.log} />
      </div>
    </div>
  );
}
