import type { Volatility } from "@/lib/types";

const PATHS: Record<Volatility, string> = {
  LOW: "M2 14 C8 13, 12 12, 18 12 S28 13, 34 12",
  MED: "M2 16 C8 15, 10 8, 16 10 S24 16, 34 7",
  HIGH: "M2 17 C7 16, 9 15, 14 14 S20 4, 26 12 S32 6, 34 5",
  EXTREME: "M2 18 C6 18, 8 17, 12 17 S16 16, 18 15 S22 2, 26 16 S32 3, 34 4",
};

export function SparklineIcon({ volatility }: { volatility: Volatility }) {
  return (
    <svg viewBox="0 0 36 20" className="h-4 w-8" aria-hidden="true">
      <path d={PATHS[volatility]} fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
