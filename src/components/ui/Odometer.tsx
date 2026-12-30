"use client";

import { useEffect, useState } from "react";

type Props = {
  value: number;
  digits?: number;
  suffix?: string;
  className?: string;
};

export function Odometer({ value, digits = 2, suffix = "", className = "" }: Props) {
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = shown;
    const delta = value - start;
    const t0 = performance.now();
    const dur = 520;
    let frame = 0;
    const tick = (now: number) => {
      if (reduce) {
        setShown(value);
        return;
      }
      const t = Math.min(1, (now - t0) / dur);
      const eased = 1 - (1 - t) ** 3;
      setShown(start + delta * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // shown is the animation origin; including it would restart every frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span className={`font-mono tabular-nums ${className}`}>
      {shown.toFixed(digits)}
      {suffix}
    </span>
  );
}
