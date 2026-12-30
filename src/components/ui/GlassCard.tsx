import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  ticks?: boolean;
  delay?: number;
};

export function GlassCard({ children, className = "", ticks = false, delay = 0 }: Props) {
  return (
    <section
      className={`glass-card ${ticks ? "hud-ticks" : ""} ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </section>
  );
}
