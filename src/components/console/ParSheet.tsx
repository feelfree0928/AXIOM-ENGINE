"use client";

import { useState } from "react";
import type { MathConfig } from "@/lib/types";
import { JsonViewer } from "./JsonViewer";

type Props = { config: MathConfig | null };

export function ParSheet({ config }: Props) {
  const [open, setOpen] = useState(true);
  const sheet = config
    ? { reelWeights: config.reelWeights, paytable: config.paytable, rtpTarget: config.rtpTarget, volatility: config.volatility }
    : {};

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" className="label-hud" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          LIVE PAR SHEET {open ? "▾" : "▸"}
        </button>
        <button
          type="button"
          aria-label="Copy PAR sheet"
          className="btn-pill border border-white/10 px-2 py-1 text-[10px] tracking-widest text-white/50"
          onClick={() => navigator.clipboard.writeText(JSON.stringify(sheet, null, 2))}
        >
          COPY
        </button>
      </div>
      {open && <JsonViewer value={sheet} />}
      <div className="mt-2 font-mono text-[11px] text-white/35">
        last edited by engine {config ? new Date(config.lastEdited).toLocaleString() : "—"}
      </div>
    </div>
  );
}
