export function AxiomLogo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg className={className} width="32" height="32" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M32 6 L54 18.5 V45.5 L32 58 L10 45.5 V18.5 Z"
        stroke="#22d3ee"
        strokeWidth="2.4"
        fill="rgba(34,211,238,0.08)"
      />
      <path d="M34.5 16 L22 34.5 H31 L28.5 48 L43 28.5 H33.5 Z" fill="#e879f9" />
    </svg>
  );
}
