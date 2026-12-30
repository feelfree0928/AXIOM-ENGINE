type Props = {
  hash: string | null;
  spinCount: number;
};

export function OutcomeStrip({ hash, spinCount }: Props) {
  const tail = hash ? hash.slice(-4) : "----";
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-white/70">
          SHA-256 …{tail}
        </span>
        {hash && (
          <span className="flex items-center gap-1 text-xs text-emerald-300">
            <span aria-hidden="true">✓</span> server-verified
          </span>
        )}
      </div>
      <div className="label-hud">
        SPINS <span className="ml-2 font-mono text-sm text-white/80">{spinCount}</span>
      </div>
    </div>
  );
}
