"use client";
import { RunData } from "@/lib/interfaces";
import { isLeapYear } from "@/lib/utils";
import dayjs from "dayjs";
import pluralize from "pluralize";
import { useRef, useState } from "react";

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
  const chartRef = useRef<HTMLDivElement>(null);
  const [hoverDay, setHoverDay] = useState<number | null>(null);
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
        {diff > 0 ? "ahead of" : "behind"} {year - 1}
      </span>{" "}
      {atThisPoint}.
    </>
  );

  const toX = (day: number) => (day / (days - 1)) * 100;
  const toY = (value: number) => (1 - value / max) * 100;

  const dayFromPointer = (clientX: number) => {
    const rect = chartRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return null;
    const ratio = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    return Math.round(ratio * (days - 1));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 7 : 1;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const start = hoverDay ?? dayIndex;
      const next = start + (e.key === "ArrowRight" ? step : -step);
      setHoverDay(Math.min(Math.max(next, 0), days - 1));
    } else if (e.key === "Escape") {
      setHoverDay(null);
    }
  };

  // Values at the hovered day; this year has no value after today.
  const hover =
    hoverDay === null
      ? null
      : {
          day: hoverDay,
          date: dayjs(`${year}-01-01`).add(hoverDay, "day"),
          current: hoverDay <= dayIndex ? current[hoverDay] : null,
          previous: hasPrevious
            ? previous[Math.min(hoverDay, previous.length - 1)]
            : null,
        };

  const endX = (dayIndex / (days - 1)) * 100;
  const endY = (1 - currentValue / max) * 100;
  const currentPath = linePath(currentShown, max);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-sm font-medium text-white/80">
          Year-over-year pace
        </h3>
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

      <div
        ref={chartRef}
        role="img"
        tabIndex={0}
        aria-label={`Cumulative runs in ${year}${
          hasPrevious ? ` compared with ${year - 1}` : ""
        }. Use the arrow keys to inspect single days.`}
        onPointerDown={(e) => setHoverDay(dayFromPointer(e.clientX))}
        onPointerMove={(e) => setHoverDay(dayFromPointer(e.clientX))}
        onPointerLeave={() => setHoverDay(null)}
        onPointerCancel={() => setHoverDay(null)}
        onPointerUp={(e) => e.pointerType !== "mouse" && setHoverDay(null)}
        onKeyDown={onKeyDown}
        onBlur={() => setHoverDay(null)}
        className="relative h-40 cursor-crosshair touch-pan-y rounded-lg outline-none select-none focus-visible:ring-2 focus-visible:ring-accent/40"
      >
        <svg
          viewBox={`0 0 ${days - 1} ${max}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
          aria-hidden
        >
          <defs>
            <linearGradient id="pace-fill" x1="0" x2="0" y1="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--color-accent)"
                stopOpacity="0.25"
              />
              <stop
                offset="100%"
                stopColor="var(--color-accent)"
                stopOpacity="0"
              />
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

        {/* Markers in HTML so they stay round despite the stretched SVG */}
        <span
          className={`pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-(--glow-accent) ring-2 ring-ink transition-opacity ${
            hover ? "opacity-0" : "opacity-100"
          }`}
          style={{ left: `${endX}%`, top: `${endY}%` }}
        />

        {hover && (
          <>
            <span
              className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-white/20"
              style={{ left: `${toX(hover.day)}%` }}
            />
            {hover.previous !== null && (
              <span
                className="pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg-muted ring-2 ring-ink"
                style={{
                  left: `${toX(hover.day)}%`,
                  top: `${toY(hover.previous)}%`,
                }}
              />
            )}
            {hover.current !== null && (
              <span
                className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-(--glow-accent) ring-2 ring-ink"
                style={{
                  left: `${toX(hover.day)}%`,
                  top: `${toY(hover.current)}%`,
                }}
              />
            )}
            <PaceTooltip
              x={toX(hover.day)}
              date={hover.date.format("ddd, D MMM")}
              year={year}
              current={hover.current}
              previous={hover.previous}
            />
          </>
        )}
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

function PaceTooltip({
  x,
  date,
  year,
  current,
  previous,
}: {
  x: number;
  date: string;
  year: number;
  current: number | null;
  previous: number | null;
}) {
  const diff =
    current !== null && previous !== null ? current - previous : null;
  // Keep the tooltip inside the chart near the edges.
  const align =
    x < 20
      ? "translate-x-0"
      : x > 80
        ? "-translate-x-full"
        : "-translate-x-1/2";

  return (
    <div
      className={`pointer-events-none absolute -top-2 z-10 border border-white/10 bg-[rgb(22_23_21/0.97)] shadow-[0_16px_40px_-12px_rgb(0_0_0/0.8)] flex min-w-36 -translate-y-full flex-col gap-1.5 rounded-xl px-3 py-2 ${align}`}
      style={{ left: `${x}%` }}
    >
      <p className="eyebrow">{date}</p>
      <div className="flex items-center justify-between gap-4 font-mono text-xs tabular-nums">
        <span className="flex items-center gap-1.5 text-fg-muted">
          <span className="h-0.5 w-3 rounded-full bg-accent" />
          {year}
        </span>
        <span className="text-fg">{current ?? "–"}</span>
      </div>
      {previous !== null && (
        <div className="flex items-center justify-between gap-4 font-mono text-xs tabular-nums">
          <span className="flex items-center gap-1.5 text-fg-muted">
            <span className="h-0.5 w-3 rounded-full bg-fg-faint" />
            {year - 1}
          </span>
          <span className="text-fg">{previous}</span>
        </div>
      )}
      {diff !== null && diff !== 0 && (
        <p
          className={`border-t border-white/8 pt-1.5 font-mono text-[11px] tabular-nums ${
            diff > 0 ? "text-accent" : "text-fg-subtle"
          }`}
        >
          {diff > 0 ? "+" : "−"}
          {Math.abs(diff)} {pluralize("run", Math.abs(diff))}
        </p>
      )}
    </div>
  );
}
