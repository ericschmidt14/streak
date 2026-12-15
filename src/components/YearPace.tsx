import dayjs from "dayjs";
import pluralize from "pluralize";
import { RunData } from "@/lib/interfaces";
import { isLeapYear } from "@/lib/utils";

const monthInitials = "JFMAMJJASOND".split("");

/** Cumulative run count for each day of the year (index 0 = 1 January). */
function cumulativeRuns(runs: RunData[], year: number): number[] {
  const days = isLeapYear(year) ? 366 : 365;
  const perDay = new Array<number>(days).fill(0);
  const start = dayjs(`${year}-01-01`);

  for (const run of runs) {
    const date = dayjs(run.date);
    if (date.year() === year) perDay[date.diff(start, "day")] += 1;
  }

  let total = 0;
  return perDay.map((count) => (total += count));
}

function linePath(values: number[], max: number) {
  return values
    .map((v, i) => `${i === 0 ? "M" : "L"}${i} ${max - v}`)
    .join(" ");
}

/**
 * Cumulative runs for the selected year against the previous year,
 * compared at the same day of the year.
 */
export default function YearPace({
  year,
  runs,
}: {
  year: number;
  runs: RunData[];
}) {
  const today = dayjs();
  const isCurrentYear = year === today.year();
  const days = isLeapYear(year) ? 366 : 365;

  const current = cumulativeRuns(runs, year);
  const previous = cumulativeRuns(runs, year - 1);
  const hasPrevious = previous[previous.length - 1] > 0;

  // For the running year only plot up to today; past years are complete.
  const dayIndex = isCurrentYear
    ? today.diff(dayjs(`${year}-01-01`), "day")
    : days - 1;
  const currentShown = current.slice(0, dayIndex + 1);
  const currentValue = currentShown[currentShown.length - 1] ?? 0;
  const previousValue = previous[Math.min(dayIndex, previous.length - 1)];

  const max = Math.max(
    currentValue,
    hasPrevious ? previous[previous.length - 1] : 0,
    1,
  );
  const diff = currentValue - previousValue;

  const atThisPoint = isCurrentYear ? " at this point" : "";
  const caption = !hasPrevious ? (
    "No runs in the previous year to compare with yet."
  ) : diff === 0 ? (
    `Exactly on par with ${year - 1}${atThisPoint}.`
  ) : (
    <>
      <span className={diff > 0 ? "font-medium text-accent" : "text-fg"}>
        {Math.abs(diff)} {pluralize("run", Math.abs(diff))}{" "}
        {diff > 0 ? "ahead of" : "behind"}
      </span>{" "}
      {year - 1}
      {atThisPoint}.
    </>
  );

  const endX = (dayIndex / (days - 1)) * 100;
  const endY = (1 - currentValue / max) * 100;
  const currentPath = linePath(currentShown, max);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-sm font-medium text-white/80">Year-over-year pace</h3>
        <p className="eyebrow">Cumulative runs</p>
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <p className="text-sm text-fg-muted">{caption}</p>
        <div className="flex items-center gap-4 font-mono text-xs text-fg-subtle tabular-nums">
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 rounded-full bg-accent" />
            {year} · {currentValue}
          </span>
          {hasPrevious && (
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-3 rounded-full bg-fg-faint" />
              {year - 1} · {previousValue}
            </span>
          )}
        </div>
      </div>

      <div className="relative h-40">
        <svg
          viewBox={`0 0 ${days - 1} ${max}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
          aria-hidden
        >
          <defs>
            <linearGradient id="pace-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.25" />
              <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Quarter grid lines */}
          {[0.25, 0.5, 0.75].map((f) => (
            <line
              key={f}
              x1={0}
              x2={days - 1}
              y1={max * f}
              y2={max * f}
              stroke="rgb(255 255 255 / 0.05)"
              vectorEffect="non-scaling-stroke"
            />
          ))}

          {hasPrevious && (
            <path
              d={linePath(previous, max)}
              fill="none"
              stroke="var(--color-fg-faint)"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              vectorEffect="non-scaling-stroke"
            />
          )}

          <path
            d={`${currentPath} L${currentShown.length - 1} ${max} L0 ${max} Z`}
            fill="url(#pace-fill)"
          />
          <path
            d={currentPath}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth={2}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* End marker in HTML so it stays round despite the stretched SVG */}
        <span
          className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-(--glow-accent) ring-2 ring-ink"
          style={{ left: `${endX}%`, top: `${endY}%` }}
        />
      </div>

      <div className="grid grid-cols-12">
        {monthInitials.map((m, i) => (
          <span
            key={i}
            className={`font-mono text-[10px] ${
              isCurrentYear && today.month() === i
                ? "text-accent"
                : "text-fg-subtle"
            }`}
          >
            {m}
          </span>
        ))}
      </div>
    </div>
  );
}
