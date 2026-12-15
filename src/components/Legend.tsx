import EffortDot from "./EffortDot";

export default function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/6 pt-4 text-xs text-white/50">
      <span className="flex items-center gap-2">
        <span className="flex items-center gap-1">
          <EffortDot effort={1} tone="run" unit={3} />
          <EffortDot effort={3} tone="run" unit={3} />
          <EffortDot effort={5} tone="run" unit={3} />
        </span>
        Easy → Hard
      </span>
      <span className="flex items-center gap-2">
        <EffortDot effort={1} tone="current" unit={4} />
        Current streak
      </span>
      <span className="flex items-center gap-2">
        <EffortDot effort={1} tone="longest" unit={4} />
        Longest streak
      </span>
      <span className="flex items-center gap-2">
        <span className="size-3.5 rounded-full ring-[1.5px] ring-white/60" />
        Today
      </span>
    </div>
  );
}
