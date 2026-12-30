"use client";

import { motion } from "framer-motion";

type Props = { active: boolean; shake: boolean };

export function BigWinFx({ active, shake }: Props) {
  if (!active) return null;
  const particles = Array.from({ length: 18 }, (_, i) => i);
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      animate={shake ? { x: [0, -6, 7, -4, 3, 0], y: [0, 3, -4, 2, 0] } : undefined}
      transition={{ duration: 0.45 }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.28),transparent_55%)]" />
      {particles.map((i) => {
        const angle = (i / particles.length) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="absolute left-1/2 top-1/2 h-2 w-2 rounded-full bg-amber-300"
            initial={{ opacity: 1, x: 0, y: 0, scale: 0.4 }}
            animate={{
              opacity: 0,
              x: Math.cos(angle) * 160,
              y: Math.sin(angle) * 110,
              scale: 1.2,
            }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        );
      })}
    </motion.div>
  );
}
