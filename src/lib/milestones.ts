import dayjs from "dayjs";
import { RunData } from "./interfaces";

export type MilestoneKey = "runs" | "streak" | "weeks" | "months";

/** A point in time at which a category's value grew. */
interface Progress {
  date: string;
  value: number;
}

export interface MilestoneCategory {
  key: MilestoneKey;
  label: string;
  unit: [singular: string, plural: string];
  tiers: number[];
  value: number;
  /** Tiers already reached, with the date each was reached. */
  reached: { tier: number; date: string }[];
  next: number | null;
}

const definitions: {
  key: MilestoneKey;
  label: string;
  unit: [string, string];
  tiers: number[];
}[] = [
  {
    key: "runs",
    label: "Total runs",
    unit: ["run", "runs"],
    tiers: [10, 50, 100, 250, 500, 1000],
  },
  {
    key: "streak",
    label: "Longest streak",
    unit: ["day", "days"],
    tiers: [7, 30, 100, 365],
  },
  {
    key: "weeks",
    label: "Perfect weeks",
    unit: ["week", "weeks"],
    tiers: [1, 4, 12, 52],
  },
  {
    key: "months",
    label: "Perfect months",
    unit: ["month", "months"],
    tiers: [1, 3, 6, 12],
  },
];

function runsProgress(sorted: RunData[]): Progress[] {
  return sorted.map((run, i) => ({ date: run.date, value: i + 1 }));
}

/** Completed Monday–Sunday weeks with a run on every single day. */
function weeksProgress(sorted: RunData[]): Progress[] {
  const daysPerWeek = new Map<string, number>();
  for (const run of sorted) {
    const date = dayjs(run.date);
    // Monday of the run's week (dayjs weeks start on Sunday).
    const monday = date.subtract((date.day() + 6) % 7, "day");
    const key = monday.format("YYYY-MM-DD");
    daysPerWeek.set(key, (daysPerWeek.get(key) ?? 0) + 1);
  }

  const today = dayjs();
  const events: Progress[] = [];
  for (const [monday, count] of daysPerWeek) {
    const sunday = dayjs(monday).add(6, "day");
    if (count === 7 && sunday.isBefore(today, "day")) {
      events.push({
        date: sunday.format("YYYY-MM-DD"),
        value: events.length + 1,
      });
    }
  }
  return events;
}

/** Every day the all-time longest streak grew. */
function streakProgress(sorted: RunData[]): Progress[] {
  const events: Progress[] = [];
  let streak = 0;
  let best = 0;
  let previous: dayjs.Dayjs | null = null;

  for (const run of sorted) {
    const date = dayjs(run.date);
    streak = previous && date.diff(previous, "day") === 1 ? streak + 1 : 1;
    previous = date;
    if (streak > best) {
      best = streak;
      events.push({ date: run.date, value: best });
    }
  }
  return events;
}

/** Completed calendar months with a run on every single day. */
function monthsProgress(sorted: RunData[]): Progress[] {
  const daysPerMonth = new Map<string, number>();
  for (const run of sorted) {
    const month = run.date.slice(0, 7);
    daysPerMonth.set(month, (daysPerMonth.get(month) ?? 0) + 1);
  }

  const today = dayjs();
  const events: Progress[] = [];
  for (const [month, count] of daysPerMonth) {
    const end = dayjs(`${month}-01`).endOf("month");
    if (count === end.date() && end.isBefore(today, "day")) {
      events.push({ date: end.format("YYYY-MM-DD"), value: events.length + 1 });
    }
  }
  return events;
}

export function getMilestones(runs: RunData[]): MilestoneCategory[] {
  // Deduplicate by date and sort chronologically.
  const sorted = [...new Map(runs.map((r) => [r.date, r])).values()].sort(
    (a, b) => a.date.localeCompare(b.date),
  );

  const progress: Record<MilestoneKey, Progress[]> = {
    runs: runsProgress(sorted),
    streak: streakProgress(sorted),
    weeks: weeksProgress(sorted),
    months: monthsProgress(sorted),
  };

  return definitions.map((def) => {
    const events = progress[def.key];
    const value = events.length ? events[events.length - 1].value : 0;
    const reached = def.tiers.flatMap((tier) => {
      const event = events.find((e) => e.value >= tier);
      return event ? [{ tier, date: event.date }] : [];
    });

    return {
      ...def,
      value,
      reached,
      next: def.tiers.find((tier) => tier > value) ?? null,
    };
  });
}

/** How long a freshly reached tier counts as new. */
export const NEW_FOR_DAYS = 7;

export function isNewMilestone(date: string) {
  return dayjs().diff(dayjs(date), "day") < NEW_FOR_DAYS;
}

const chipLabels: Record<MilestoneKey, (tier: number) => string> = {
  runs: (n) => `${n} runs`,
  streak: (n) => `${n}-day streak`,
  weeks: (n) => `${n} perfect ${n === 1 ? "week" : "weeks"}`,
  months: (n) => `${n} perfect ${n === 1 ? "month" : "months"}`,
};

export interface RecentMilestone {
  key: MilestoneKey;
  tier: number;
  date: string;
  label: string;
}

/** Which unlock to feature first when one run unlocks several. */
const featureOrder: MilestoneKey[] = ["streak", "months", "weeks", "runs"];

/**
 * Tiers reached with `after` that weren't reached with `before`, streaks
 * first, then the biggest tier.
 */
export function getNewlyReached(
  before: RunData[],
  after: RunData[],
): RecentMilestone[] {
  const had = new Set(
    getMilestones(before).flatMap((c) =>
      c.reached.map((r) => `${c.key}:${r.tier}`),
    ),
  );
  return getMilestones(after)
    .flatMap((c) =>
      c.reached
        .filter((r) => !had.has(`${c.key}:${r.tier}`))
        .map((r) => ({ key: c.key, ...r, label: chipLabels[c.key](r.tier) })),
    )
    .sort(
      (a, b) =>
        featureOrder.indexOf(a.key) - featureOrder.indexOf(b.key) ||
        b.tier - a.tier,
    );
}

/** Tiers reached within the last NEW_FOR_DAYS days, newest first. */
export function getRecentMilestones(runs: RunData[]): RecentMilestone[] {
  return getMilestones(runs)
    .flatMap((c) =>
      c.reached
        .filter((r) => isNewMilestone(r.date))
        .map((r) => ({ key: c.key, ...r, label: chipLabels[c.key](r.tier) })),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.tier - a.tier);
}
