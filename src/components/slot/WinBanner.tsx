"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Odometer } from "@/components/ui/Odometer";

type Props = { mult: number; visible: boolean; big: boolean };

export function WinBanner({ mult, visible, big }: Props) {
  return (
    <AnimatePresence>
      {visible && mult > 0 && (
        <motion.div
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
          initial={{ opacity: 0, scale: 0.86 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.92 }}
        >
          <div
            className={`rounded-2xl border px-6 py-3 text-center backdrop-blur-xl ${
              big
                ? "border-amber-300/50 bg-amber-400/15 shadow-[0_0_40px_rgba(251,191,36,0.35)]"
                : "border-cyan-300/30 bg-black/50"
            }`}
          >
            <div className="label-hud">{big ? "BIG WIN" : "LINE WIN"}</div>
            <div className="font-heading text-4xl text-amber-300">
              WIN <Odometer value={mult} digits={2} suffix="x" />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
