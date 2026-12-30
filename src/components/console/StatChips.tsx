"use client";

import { Odometer } from "@/components/ui/Odometer";

type Props = { hitFreq: number; maxExposure: number; houseEdge: number };

export function StatChips({ hitFreq, maxExposure, houseEdge }: Props) {
  const chips = [
    { label: "Hit Freq", value: hitFreq, digits: 2, suffix: "%" },
    { label: "Max Exposure", value: maxExposure, digits: 1, suffix: "x" },
    { label: "House Edge", value: houseEdge, digits: 2, suffix: "%" },
  ];
  return (
    <div className="grid grid-cols-3 gap-2">
      {chips.map((chip) => (
        <div key={chip.label} className="rounded-xl border border-white/8 bg-white/[0.03] px-2 py-2">
          <div className="label-hud">{chip.label}</div>
          <Odometer value={chip.value} digits={chip.digits} suffix={chip.suffix} className="text-lg text-white" />
        </div>
      ))}
    </div>
  );
}
