"use client";

import { VOLATILITY, type Volatility } from "@/lib/types";
import { SparklineIcon } from "./SparklineIcon";

type Props = {
  value: Volatility;
  disabled: boolean;
  onChange: (value: Volatility) => void;
};

export function VolatilityControl({ value, disabled, onChange }: Props) {
  return (
    <div>
      <div className="label-hud mb-2">Volatility</div>
      <div className="grid grid-cols-4 gap-1 rounded-full border border-white/10 bg-black/20 p-1">
        {VOLATILITY.map((level) => (
          <button
            key={level}
            type="button"
            disabled={disabled}
            aria-label={`Volatility ${level}`}
            aria-pressed={value === level}
            onClick={() => onChange(level)}
            className={`btn-pill flex flex-col items-center px-1 py-1.5 text-[10px] tracking-widest disabled:opacity-40 ${
              value === level ? "bg-white/10 text-cyan-200" : "text-white/45"
            }`}
          >
            <SparklineIcon volatility={level} />
            {level}
          </button>
        ))}
      </div>
    </div>
  );
}
