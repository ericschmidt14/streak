const grain =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const glows = [
  {
    position: "top-[-20%] left-[-15%] h-[70vmax] w-[70vmax]",
    drift: "animate-drift-a",
    alpha: 0.22,
    pulse: 7,
    delay: 0,
  },
  {
    position: "top-[25%] right-[-25%] h-[75vmax] w-[75vmax]",
    drift: "animate-drift-b",
    alpha: 0.14,
    pulse: 9,
    delay: -3,
  },
  {
    position: "bottom-[-35%] left-[10%] h-[60vmax] w-[60vmax]",
    drift: "animate-drift-c",
    alpha: 0.1,
    pulse: 11,
    delay: -6,
  },
];

/**
 * Drifting, softly pulsing aurora glows plus a film grain overlay. Sits behind
 * every screen and gives the glass surfaces something to refract.
 */
export default function AmbientBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {glows.map((g) => (
        // Outer layer drifts, inner layer pulses on its own rhythm.
        <div key={g.drift} className={`absolute ${g.position} ${g.drift}`}>
          <div
            className="h-full w-full animate-glow-pulse rounded-full blur-3xl"
            style={{
              backgroundImage: `radial-gradient(closest-side, rgb(255 138 61 / ${g.alpha}), transparent)`,
              animationDuration: `${g.pulse}s`,
              animationDelay: `${g.delay}s`,
            }}
          />
        </div>
      ))}
      <div
        className="absolute inset-0 opacity-[0.07] mix-blend-overlay"
        style={{ backgroundImage: grain }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_40%,rgb(8_9_8/0.7)_100%)]" />
    </div>
  );
}
