import dayjs from "dayjs";
import { RunData } from "@/lib/interfaces";

// Monday-first, matching the calendar view.
const weekdays = [
  { short: "M", name: "Monday" },
  { short: "T", name: "Tuesday" },
  { short: "W", name: "Wednesday" },
  { short: "T", name: "Thursday" },
  { short: "F", name: "Friday" },
  { short: "S", name: "Saturday" },
  { short: "S", name: "Sunday" },
];

/** Share of each weekday (so far this year) that had a run. */
export default function WeekdayRhythm({
  year,
  runs,
}: {
  year: number;
  runs: RunData[];
}) {
  const today = dayjs();
  const start = dayjs(`${year}-01-01`);
  const end = year === today.year() ? today : start.endOf("year");

  const occurrences = new Array<number>(7).fill(0);
  for (let d = start; !d.isAfter(end, "day"); d = d.add(1, "day")) {
    occurrences[(d.day() + 6) % 7] += 1;
  }

  const ran = new Array<number>(7).fill(0);
  for (const run of runs) {
    const date = dayjs(run.date);
    if (date.year() === year && !date.isAfter(end, "day")) {
      ran[(date.day() + 6) % 7] += 1;
    }
  }

  const shares = weekdays.map((w, i) => ({
    ...w,
    share: occurrences[i] ? Math.round((ran[i] / occurrences[i]) * 100) : 0,
  }));

  const hasRuns = ran.some((n) => n > 0);
  const maxShare = Math.max(...shares.map((s) => s.share));
  const strongest = shares.filter((s) => s.share === maxShare);
  const allEqual = strongest.length === shares.length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-sm font-medium text-white/80">Weekday rhythm</h3>
        <p className="eyebrow">Days with a run</p>
      </div>

      {hasRuns && !allEqual && (
        <p className="text-sm text-fg-muted">
          {strongest.length === 1 ? (
            <>
              <span className="font-medium text-accent">
                {strongest[0].name}s
              </span>{" "}
              are your strongest day at {maxShare}%.
            </>
          ) : (
            <>
              Your strongest days are{" "}
              <span className="font-medium text-accent">
                {strongest.map((w) => `${w.name}s`).join(" and ")}
              </span>{" "}
              at {maxShare}%.
            </>
          )}
        </p>
      )}

      <div className="grid h-36 grid-cols-7 items-end gap-3">
        {shares.map((s, i) => {
          const isStrongest = hasRuns && !allEqual && s.share === maxShare;
          return (
            <div
              key={i}
              className="flex h-full flex-col items-center justify-end gap-2"
              title={`${s.name}: ${s.share}%`}
            >
              <span
                className={`font-mono text-[10px] tabular-nums ${
                  isStrongest ? "text-accent" : "text-fg-subtle"
                }`}
              >
                {s.share}%
              </span>
              <div className="relative w-full max-w-6 flex-1 overflow-hidden rounded-full bg-white/6">
                <div
                  className={`absolute inset-x-0 bottom-0 rounded-full transition-all duration-700 ${
                    isStrongest ? "bg-accent shadow-(--glow-accent)" : "bg-white/25"
                  }`}
                  style={{ height: `${Math.max(s.share, 2)}%` }}
                />
              </div>
              <span
                className={`font-mono text-[10px] ${
                  isStrongest ? "text-accent" : "text-fg-subtle"
                }`}
              >
                {s.short}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
