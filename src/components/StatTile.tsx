export default function StatTile({
  label,
  value,
  detail,
  icon,
  surface = "tile",
}: {
  label: string;
  value: string | number;
  detail?: string;
  icon?: React.ReactNode;
  /** "tile" when nested in a glass card, "glass" when on the page background. */
  surface?: "tile" | "glass";
}) {
  return (
    <div
      className={`flex flex-col gap-3 p-4 ${
        surface === "glass" ? "glass rounded-3xl md:p-5" : "tile rounded-2xl"
      }`}
    >
      <div className="flex items-center justify-between">
        <p className="eyebrow">{label}</p>
        {icon}
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="font-mono text-3xl leading-none font-medium tracking-tighter text-white tabular-nums">
          {value}
        </span>
        {detail && <span className="text-sm text-white/45">{detail}</span>}
      </div>
    </div>
  );
}
