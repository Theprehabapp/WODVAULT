// WODVAULT logo: upright tally mark (four strokes and a slash) beside the
// italic wordmark, solid WOD and outlined VAULT. Greyscale only; inherits
// colour from the surrounding text (currentColor).

const STROKES = [28, 42, 56, 70];

export function TallyMark({ size = 24, italic = false, className = "" }: { size?: number; italic?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className={className}>
      <g stroke="currentColor" strokeWidth="8" strokeLinecap="round" transform={italic ? "translate(50 50) skewX(-12) translate(-50 -50)" : undefined}>
        {STROKES.map((x) => (
          <line key={x} x1={x} y1="22" x2={x} y2="78" />
        ))}
        <line x1="16" y1="70" x2="84" y2="30" />
      </g>
    </svg>
  );
}

export default function Logo({ size = 24, className = "" }: { size?: number; className?: string }) {
  // Outline gets proportionally heavier at small sizes so VAULT doesn't vanish.
  const outline = Math.max(1.1, size * 0.04);
  return (
    <span
      role="img"
      aria-label="WODVAULT"
      className={`inline-flex items-center gap-[0.25em] font-display font-extrabold italic leading-none tracking-tight whitespace-nowrap ${className}`}
      style={{ fontSize: size }}
    >
      <TallyMark size={Math.round(size * 0.95)} />
      <span aria-hidden="true">
        WOD<span style={{ WebkitTextFillColor: "transparent", WebkitTextStroke: `${outline}px currentColor` }}>VAULT</span>
      </span>
    </span>
  );
}
