"use client";

type Props = {
  p3: number;
  p4: number;
  p5: number;
  disabled: boolean;
  onForce: () => void;
};

function Bar({ label, value }: { label: string; value: number }) {
  const pct = Math.min(100, value * 100 * 40);
  return (
    <div>
      <div className="mb-1 flex justify-between font-mono text-[11px] text-white/50">
        <span>{label}</span>
        <span>{(value * 100).toFixed(3)}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-400" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function QaOverride({ p3, p4, p5, disabled, onForce }: Props) {
  return (
    <div className="space-y-3">
      <div className="label-hud">QA OVERRIDE</div>
      <Bar label="3 scatter" value={p3} />
      <Bar label="4 scatter" value={p4} />
      <Bar label="5 scatter" value={p5} />
      <button
        type="button"
        aria-label="Force bonus free spins, development cheat"
        disabled={disabled}
        onClick={onForce}
        className="btn-pill w-full border border-amber-300/40 bg-amber-400/10 px-4 py-2 text-sm text-amber-200 disabled:opacity-40"
      >
        FORCE BONUS · DEV CHEAT
      </button>
    </div>
  );
}
