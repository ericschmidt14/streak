import dayjs from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import { useStreakContext } from "@/context/StreakContext";
import EffortDot, { DotTone } from "./EffortDot";

dayjs.extend(isSameOrBefore);

export default function Day({
  date,
  effort,
  isInLongestStreak,
  isInCurrentStreak,
  isToday,
}: {
  date: string;
  effort?: number;
  isInLongestStreak?: boolean;
  isInCurrentStreak?: boolean;
  isToday?: boolean;
}) {
  const { selectedRun, selectRun, view } = useStreakContext();

  const isSelected = selectedRun?.date === date;
  const isPastOrToday = dayjs(date).isSameOrBefore(dayjs(), "day");

  const tone: DotTone =
    isInCurrentStreak && isInLongestStreak
      ? "both"
      : isInCurrentStreak
        ? "current"
        : isInLongestStreak
          ? "longest"
          : effort
            ? "run"
            : isPastOrToday
              ? "empty"
              : "future";

  return (
    <button
      type="button"
      disabled={!isPastOrToday}
      aria-label={dayjs(date).format("D MMMM YYYY")}
      aria-current={isToday ? "date" : undefined}
      onClick={() => selectRun({ date, effort: effort ?? 1 })}
      className="group relative flex aspect-square max-h-8 max-w-8 items-center justify-center rounded-full outline-none enabled:cursor-pointer focus-visible:ring-2 focus-visible:ring-accent/60"
    >
      {(isToday || isSelected) && (
        <span
          className={`absolute inset-[12%] rounded-full ring-[1.5px] ${
            isSelected ? "ring-accent" : "ring-white/60"
          }`}
        />
      )}
      <EffortDot
        effort={effort}
        tone={tone}
        unit={view === "calendar" ? 2.4 : 4}
        className="group-enabled:group-hover:scale-125"
      />
    </button>
  );
}
