"use client";

import { motion } from "framer-motion";
import { SymbolSvg } from "./SymbolSvg";

type Props = {
  symbols: number[];
  spinning: boolean;
  turbo: boolean;
  winningRows: Set<number>;
  delayMs: number;
};

const FILLER = [0, 3, 5, 1, 6, 2, 4, 0, 5, 3, 1, 2];

export function ReelColumn({ symbols, spinning, turbo, winningRows, delayMs }: Props) {
  const strip = spinning ? [...FILLER, ...FILLER, ...symbols] : symbols;
  return (
    <div className="relative h-[276px] w-[84px] overflow-hidden rounded-xl border border-white/10 bg-black/30">
      <motion.div
        className="flex flex-col items-center"
        animate={
          spinning
            ? { y: [0, -92 * 8], filter: "blur(2px)" }
            : { y: 0, filter: "blur(0px)" }
        }
        transition={
          spinning
            ? { duration: turbo ? 0.28 : 0.55, repeat: Infinity, ease: "linear" }
            : { type: "spring", stiffness: 420, damping: 18, delay: delayMs / 1000 }
        }
      >
        {strip.map((symbol, i) => (
          <div key={`${symbol}-${i}`} className="flex h-[92px] items-center justify-center">
            <SymbolSvg id={symbol} glow={!spinning && winningRows.has(i)} />
          </div>
        ))}
      </motion.div>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-[#05060a] to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#05060a] to-transparent" />
    </div>
  );
}
