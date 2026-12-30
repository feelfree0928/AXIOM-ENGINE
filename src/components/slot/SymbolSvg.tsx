const PALETTE: Record<number, { from: string; to: string; glow: string }> = {
  0: { from: "#67e8f9", to: "#0891b2", glow: "#22d3ee" },
  1: { from: "#f5d0fe", to: "#c026d3", glow: "#e879f9" },
  2: { from: "#fde68a", to: "#d97706", glow: "#fbbf24" },
  3: { from: "#6ee7b7", to: "#059669", glow: "#34d399" },
  4: { from: "#c4b5fd", to: "#6d28d9", glow: "#a78bfa" },
  5: { from: "#fff7d6", to: "#fbbf24", glow: "#fde68a" },
  6: { from: "#fecaca", to: "#dc2626", glow: "#f87171" },
};

type Props = { id: number; glow?: boolean; size?: number };

export function SymbolSvg({ id, glow = false, size = 72 }: Props) {
  const tone = PALETTE[id] ?? PALETTE[0];
  const gid = `g-${id}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 72 72"
      className={glow ? "symbol-glow" : ""}
      style={{ filter: glow ? `drop-shadow(0 0 10px ${tone.glow})` : `drop-shadow(0 0 4px ${tone.glow}55)` }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={tone.from} />
          <stop offset="100%" stopColor={tone.to} />
        </linearGradient>
      </defs>
      {id === 0 && <circle cx="36" cy="36" r="20" fill={`url(#${gid})`} />}
      {id === 1 && <polygon points="36,10 60,36 36,62 12,36" fill={`url(#${gid})`} />}
      {id === 2 && <polygon points="36,8 58,20 58,52 36,64 14,52 14,20" fill={`url(#${gid})`} />}
      {id === 3 && <polygon points="36,10 62,58 10,58" fill={`url(#${gid})`} />}
      {id === 4 && <rect x="16" y="16" width="40" height="40" rx="6" fill={`url(#${gid})`} />}
      {id === 5 && (
        <polygon
          points="36,8 43,28 64,28 47,40 54,60 36,48 18,60 25,40 8,28 29,28"
          fill={`url(#${gid})`}
        />
      )}
      {id === 6 && (
        <text
          x="36"
          y="48"
          textAnchor="middle"
          fontSize="40"
          fontWeight="700"
          fill={`url(#${gid})`}
          fontFamily="var(--font-space), sans-serif"
        >
          7
        </text>
      )}
    </svg>
  );
}

export const SYMBOL_NAMES = ["CIRCLE", "DIAMOND", "HEX", "TRIANGLE", "SQUARE", "SCATTER", "WILD"];
