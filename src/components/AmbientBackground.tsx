const grain =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/**
 * Slowly drifting aurora glows plus a film grain overlay. Sits behind
 * every screen and gives the glass surfaces something to refract.
 */
export default function AmbientBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute -top-[20%] -left-[15%] h-[70vmax] w-[70vmax] animate-drift-a rounded-full bg-[radial-gradient(closest-side,rgb(255_138_61/0.18),transparent)] blur-3xl" />
      <div className="absolute top-[25%] -right-[25%] h-[75vmax] w-[75vmax] animate-drift-b rounded-full bg-[radial-gradient(closest-side,rgb(255_138_61/0.1),transparent)] blur-3xl" />
      <div className="absolute -bottom-[35%] left-[10%] h-[60vmax] w-[60vmax] animate-drift-c rounded-full bg-[radial-gradient(closest-side,rgb(255_138_61/0.07),transparent)] blur-3xl" />
      <div
        className="absolute inset-0 opacity-[0.07] mix-blend-overlay"
        style={{ backgroundImage: grain }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_40%,rgb(8_9_8/0.7)_100%)]" />
    </div>
  );
}
