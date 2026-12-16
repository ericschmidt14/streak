import dayjs from "dayjs";
import pluralize from "pluralize";
import { RunData } from "@/lib/interfaces";
import { calculateYearLongestStreak, isLeapYear } from "@/lib/utils";
import EffortDot from "./EffortDot";
import StatTile from "./StatTile";
import WeekdayRhythm from "./WeekdayRhythm";
import YearPace from "./YearPace";

const effortShades = {
  easy: "rgb(255 138 61 / 0.35)",
  moderate: "rgb(255 138 61 / 0.65)",
  hard: "var(--color-accent)",
};

/** Surface for a chart, matching the stat tiles above it. */
function ChartTile({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`tile rounded-2xl p-4 md:p-5 ${className}`}>
      {children}
    </section>
  );
}

function calculateYearStats(runs: RunData[], year: number) {
  const daysInYear = isLeapYear(year) ? 366 : 365;
  const yearRuns = runs.filter((run) => dayjs(run.date).year() === year);

  const monthly = Array.from({ length: 12 }).map((_, monthIndex) => {
    const monthRuns = yearRuns.filter(
      (run) => dayjs(run.date).month() === monthIndex,
    );
    return {
      month: dayjs().month(monthIndex).format("MMM"),
      effort: monthRuns.reduce((sum, run) => sum + run.effort, 0),
      runs: monthRuns.length,
    };
  });

  return {
    daysInYear,
    totalRuns: yearRuns.length,
    easyRuns: yearRuns.filter((run) => run.effort === 1).length,
    moderateRuns: yearRuns.filter((run) => run.effort === 3).length,
    hardRuns: yearRuns.filter((run) => run.effort >= 5).length,
    longestStreakOfYear: calculateYearLongestStreak(runs, year),
    monthly,
  };
}

export default function Stats({
  year,
  runs,
}: {
  year: number;
  runs: RunData[];
}) {
  const stats = calculateYearStats(runs, year);
  const runPercentage = Math.round((stats.totalRuns / stats.daysInYear) * 100);
  const maxEffort = Math.max(...stats.monthly.map((m) => m.effort), 1);
  const now = dayjs();

  const distribution = [
    { label: "Easy", count: stats.easyRuns, color: effortShades.easy },
    {
      label: "Moderate",
      count: stats.moderateRuns,
      color: effortShades.moderate,
    },
    { label: "Hard", count: stats.hardRuns, color: effortShades.hard },
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile
          label="Runs"
          value={stats.totalRuns}
          detail={`/ ${stats.daysInYear}`}
        />
        <StatTile label="Run days" value={`${runPercentage}%`} />
        <StatTile
          label="Best streak"
          value={stats.longestStreakOfYear}
          detail={pluralize("day", stats.longestStreakOfYear)}
        />
        <StatTile
          label="Rest days"
          value={stats.daysInYear - stats.totalRuns}
        />
      </div>

      <ChartTile>
        <YearPace year={year} runs={runs} />
      </ChartTile>

      <div className="grid gap-3 md:grid-cols-2">
        <ChartTile className="flex flex-col gap-4">
          <h3 className="text-sm font-medium text-white/80">Effort mix</h3>
          <div className="flex h-2.5 gap-1 overflow-hidden rounded-full bg-white/6">
            {distribution.map(
              (d) =>
                d.count > 0 && (
                  <div
                    key={d.label}
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${(d.count / stats.daysInYear) * 100}%`,
                      background: d.color,
                    }}
                  />
                ),
            )}
          </div>
          <ul className="mt-auto flex flex-col divide-y divide-white/6">
            {distribution.map((d, i) => (
              <li
                key={d.label}
                className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <span className="flex size-6 items-center justify-center">
                  <EffortDot
                    effort={i * 2 + 1}
                    tone="run"
                    unit={3}
                    color={d.color}
                  />
                </span>
                <span className="flex-1 text-sm text-fg-muted">{d.label}</span>
                <span className="font-mono text-lg leading-tight text-white tabular-nums">
                  {d.count}
                </span>
                <span className="w-10 text-right font-mono text-xs text-fg-subtle tabular-nums">
                  {stats.totalRuns
                    ? Math.round((d.count / stats.totalRuns) * 100)
                    : 0}
                  %
                </span>
              </li>
            ))}
          </ul>
        </ChartTile>

        <ChartTile>
          <WeekdayRhythm year={year} runs={runs} />
        </ChartTile>
      </div>

      <ChartTile className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-medium text-white/80">Monthly effort</h3>
          <p className="eyebrow">Combined effort score</p>
        </div>
        <div className="grid h-48 grid-cols-12 items-end gap-2 md:gap-3">
          {stats.monthly.map((m, i) => {
            const isCurrent = now.year() === year && now.month() === i;
            return (
              <div
                key={m.month}
                className="flex h-full flex-col items-center justify-end gap-2"
                title={`${m.month}: ${m.runs} ${pluralize("run", m.runs)}, effort ${m.effort}`}
              >
                <span className="font-mono text-[10px] text-white/40 tabular-nums">
                  {m.effort > 0 ? m.effort : ""}
                </span>
                <div
                  className={`w-full max-w-6 rounded-full transition-all duration-700 ${
                    isCurrent
                      ? "bg-accent shadow-(--glow-accent)"
                      : "bg-white/25"
                  }`}
                  style={{
                    height: `${Math.max((m.effort / maxEffort) * 100, 2)}%`,
                  }}
                />
                <span
                  className={`font-mono text-[10px] ${
                    isCurrent ? "text-accent" : "text-white/40"
                  }`}
                >
                  {m.month.substring(0, 1)}
                </span>
              </div>
            );
          })}
        </div>
      </ChartTile>
    </div>
  );
}
