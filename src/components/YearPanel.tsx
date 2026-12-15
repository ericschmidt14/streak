"use client";
import { ActionIcon } from "@mantine/core";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import dayjs from "dayjs";
import pluralize from "pluralize";
import { useStreakContext } from "@/context/StreakContext";
import Legend from "./Legend";
import Month from "./Month";
import Stats from "./Stats";

const months = Array.from({ length: 12 }, (_, i) =>
  dayjs().month(i).format("MMMM"),
);

const viewTitles = {
  grid: "Year at a glance",
  calendar: "Calendar",
  stats: "Statistics",
};

export default function YearPanel() {
  const { view, runs, currentYear, setCurrentYear, minYear, maxYear } =
    useStreakContext();

  const yearRuns = runs.filter((r) => dayjs(r.date).year() === currentYear);

  return (
    <section className="glass flex flex-col gap-6 rounded-3xl p-4 md:p-6">
      <header className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="eyebrow">{viewTitles[view]}</p>
          <div className="-ml-2 flex items-center gap-1">
            <ActionIcon
              size="lg"
              aria-label="Previous year"
              onClick={() => setCurrentYear(currentYear - 1)}
              disabled={currentYear <= minYear}
              className="text-fg-muted"
            >
              <IconChevronLeft size={20} />
            </ActionIcon>
            <h2 className="font-mono text-3xl font-medium tracking-tighter text-white tabular-nums">
              {currentYear}
            </h2>
            <ActionIcon
              size="lg"
              aria-label="Next year"
              onClick={() => setCurrentYear(currentYear + 1)}
              disabled={currentYear >= maxYear}
              className="text-fg-muted"
            >
              <IconChevronRight size={20} />
            </ActionIcon>
          </div>
        </div>
        <p className="pb-2 font-mono text-sm text-white/50 tabular-nums">
          {yearRuns.length} {pluralize("run", yearRuns.length)}
        </p>
      </header>

      {view === "stats" ? (
        <Stats year={currentYear} runs={runs} />
      ) : (
        <>
          <div
            className={
              view === "calendar"
                ? "grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
                : "grid grid-cols-[repeat(13,minmax(0,1fr))] lg:grid-cols-1"
            }
          >
            {view === "grid" && (
              <div className="grid grid-cols-1 grid-rows-[repeat(32,minmax(0,1fr))] gap-1.5 lg:grid-cols-[repeat(32,minmax(0,1fr))] lg:grid-rows-1">
                <div className="aspect-square max-h-8 max-w-8" />
                {Array.from({ length: 31 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex aspect-square max-h-8 max-w-8 items-center justify-center font-mono text-[10px] text-white/30 tabular-nums"
                  >
                    {index + 1}
                  </div>
                ))}
              </div>
            )}
            {months.map((m, index) => (
              <Month key={m} name={m} index={index} year={currentYear} />
            ))}
          </div>
          <Legend />
        </>
      )}
    </section>
  );
}
