import { useStreakContext } from "@/context/StreakContext";
import { isLeapYear } from "@/lib/utils";
import Day from "./Day";

const weekdays = ["M", "T", "W", "T", "F", "S", "S"];

export default function Month({
  name,
  index,
  year,
}: {
  name: string;
  index: number;
  year: number;
}) {
  const { view, runs, longestStreakDates, currentStreakDates } =
    useStreakContext();

  const days = [
    31,
    isLeapYear(year) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  const monthData = runs.filter((d) => {
    const date = new Date(d.date);
    return date.getFullYear() === year && date.getMonth() === index;
  });

  const today = new Date();
  const isCurrentMonth =
    today.getFullYear() === year && today.getMonth() === index;

  const daysData = Array.from({ length: days[index] }).map((_, dayIndex) => {
    const date = `${year}-${String(index + 1).padStart(2, "0")}-${String(
      dayIndex + 1,
    ).padStart(2, "0")}`;

    return (
      <Day
        key={dayIndex}
        date={date}
        effort={
          monthData.find((d) => new Date(d.date).getDate() === dayIndex + 1)
            ?.effort
        }
        isInLongestStreak={longestStreakDates.includes(date)}
        isInCurrentStreak={currentStreakDates.includes(date)}
        isToday={isCurrentMonth && today.getDate() === dayIndex + 1}
      />
    );
  });

  const firstDayOfMonth = new Date(
    `${year}-${String(index + 1).padStart(2, "0")}-${String(1).padStart(
      2,
      "0",
    )}`,
  ).getDay();

  if (view === "calendar") {
    return (
      <div className="flex flex-col gap-2">
        <h3
          className={`flex items-baseline justify-between text-sm font-medium ${
            isCurrentMonth ? "text-white" : "text-white/60"
          }`}
        >
          {name}
          {monthData.length > 0 && (
            <span className="font-mono text-[11px] font-normal text-white/35 tabular-nums">
              {monthData.length}
            </span>
          )}
        </h3>
        <div className="grid grid-cols-7">
          {weekdays.map((d, i) => (
            <div
              key={i}
              className="pb-1 text-center font-mono text-[9px] text-white/25"
            >
              {d}
            </div>
          ))}
          {Array.from({ length: (firstDayOfMonth + 6) % 7 }).map(
            (_, dayIndex) => (
              <div key={`pad-${dayIndex}`} />
            ),
          )}
          {daysData}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 grid-rows-[repeat(32,minmax(0,1fr))] gap-1.5 lg:grid-cols-[repeat(32,minmax(0,1fr))] lg:grid-rows-1">
      <div
        className={`flex aspect-square max-h-8 max-w-8 items-center justify-center font-mono text-[10px] ${
          isCurrentMonth ? "text-accent" : "text-white/40"
        }`}
      >
        {name.substring(0, 1)}
      </div>
      {daysData}
    </div>
  );
}
