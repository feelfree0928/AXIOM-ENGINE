"use client";

import { PAYLINE_COLORS, PAYLINE_POINTS } from "@/lib/paylines";

type Props = { winningLines: number[] };

export function PaylineOverlay({ winningLines }: Props) {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 500 300"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {PAYLINE_POINTS.map((points, i) => {
        const active = winningLines.includes(i);
        return (
          <polyline
            key={points}
            points={points}
            fill="none"
            stroke={PAYLINE_COLORS[i]}
            strokeWidth={active ? 3.2 : 1}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={active ? 0.95 : 0.12}
            pathLength={1}
            style={
              active
                ? {
                    strokeDasharray: 1,
                    strokeDashoffset: 0,
                    animation: "draw-line 520ms ease forwards",
                  }
                : undefined
            }
          />
        );
      })}
    </svg>
  );
}
