"use client";

type Props = {
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
};

export function RtpSlider({ value, disabled, onChange }: Props) {
  const pct = ((value - 85) / 13) * 100;
  return (
    <div>
      <div className="mb-2 flex items-end justify-between">
        <span className="label-hud">RTP Target</span>
        <span className="stat-num text-cyan-300">{value.toFixed(1)}%</span>
      </div>
      <input
        type="range"
        min={85}
        max={98}
        step={0.5}
        value={value}
        disabled={disabled}
        aria-label="RTP target"
        onChange={(e) => onChange(Number(e.target.value))}
        className="rtp-slider w-full"
        style={{
          background: `linear-gradient(90deg, #22d3ee ${pct}%, rgba(255,255,255,0.08) ${pct}%)`,
        }}
      />
    </div>
  );
}
