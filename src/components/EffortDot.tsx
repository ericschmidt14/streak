export type DotTone = "empty" | "future" | "run" | "current" | "longest" | "both";

const toneStyles: Record<DotTone, React.CSSProperties> = {
  empty: { background: "rgb(255 255 255 / 0.12)" },
  future: { background: "rgb(255 255 255 / 0.05)" },
  run: { background: "rgb(255 255 255 / 0.85)" },
  current: { background: "var(--color-accent)", boxShadow: "var(--glow-accent)" },
  longest: {
    background: "rgb(255 138 61 / 0.12)",
    boxShadow: "inset 0 0 0 1.5px var(--color-accent)",
  },
  both: {
    background: "var(--color-accent)",
    boxShadow:
      "0 0 0 2px var(--color-ink), 0 0 0 3.5px var(--color-accent), var(--glow-accent)",
  },
};

/**
 * The core visual unit of the app: a dot whose size encodes effort and
 * whose fill and ring encode streak membership.
 */
export default function EffortDot({
  effort,
  tone,
  unit = 4,
  color,
  className = "",
}: {
  effort?: number;
  tone: DotTone;
  /** Overrides the tone's fill, e.g. to match a chart series. */
  color?: string;
  /** Pixel size per effort step. */
  unit?: number;
  className?: string;
}) {
  const size = (effort ? effort + 1 : 1) * unit;

  return (
    <span
      className={`block shrink-0 rounded-full transition-all duration-300 ${className}`}
      style={{
        width: size,
        height: size,
        ...toneStyles[tone],
        ...(color && { background: color }),
      }}
    />
  );
}
