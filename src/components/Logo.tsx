// WODVAULT logo (direction D): upright tally mark (four strokes and a slash)
// beside the IBM Plex Mono wordmark. Greyscale only; inherits colour from
// the surrounding text (currentColor).

const STROKES = [28, 42, 56, 70];

export function TallyMark({ size = 24, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className={className}>
      <g stroke="currentColor" strokeWidth="8" strokeLinecap="round">
        {STROKES.map((x) => (
          <line key={x} x1={x} y1="22" x2={x} y2="78" />
        ))}
        <line x1="16" y1="70" x2="84" y2="30" />
      </g>
    </svg>
  );
}

export default function Logo({ size = 24, className = "" }: { size?: number; className?: string }) {
  return (
    <span
      role="img"
      aria-label="WODVAULT"
      className={`inline-flex items-center gap-[0.25em] font-mono font-semibold leading-none tracking-[0.02em] whitespace-nowrap ${className}`}
      style={{ fontSize: size }}
    >
      <TallyMark size={Math.round(size * 0.95)} />
      <span aria-hidden="true">WODVAULT</span>
    </span>
  );
}
