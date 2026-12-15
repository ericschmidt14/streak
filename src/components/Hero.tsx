"use client";
import { Sparkline } from "@mantine/charts";
import {
  IconCircleCheckFilled,
  IconFlame,
  IconMedal,
  IconTrophy,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import Link from "next/link";
import pluralize from "pluralize";
import { useStreakContext } from "@/context/StreakContext";
import { getRecentMilestones } from "@/lib/milestones";
import { hasRunToday } from "@/lib/utils";

function getGreeting(hour: number) {
  if (hour < 5) return "Up early,";
  if (hour < 11) return "Good morning,";
  if (hour < 13) return "Hi,";
  if (hour < 17) return "Good afternoon,";
  if (hour < 22) return "Good evening,";
  return "Good night,";
}

export default function Hero() {
  const { user, runs, currentStreak, longestStreak, streakHistory } =
    useStreakContext();

  const recentMilestones = getRecentMilestones(runs);



  const name = user?.user_metadata.display_name;
  const ranToday = hasRunToday(runs);

  const now = dayjs();
  const yearRuns = runs.filter((r) => dayjs(r.date).year() === now.year());
  const dayOfYear = now.diff(now.startOf("year"), "day") + 1;
  const yearRate = Math.round((yearRuns.length / dayOfYear) * 100);

  const isRecord = longestStreak > 0 && currentStreak >= longestStreak;
  const toRecord = Math.max(longestStreak - currentStreak, 0);
  const recordProgress =
    longestStreak > 0 ? Math.min(currentStreak / longestStreak, 1) : 0;

  const status = ranToday
    ? { text: "Logged today", icon: <IconCircleCheckFilled size={14} /> }
    : currentStreak > 0
      ? { text: "Run today to keep it alive", icon: <IconFlame size={14} /> }
      : { text: "Start a new streak today", icon: <IconFlame size={14} /> };

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 pt-2">
        <h1 className="text-3xl leading-tight tracking-tight text-white md:text-4xl">
          <span className="font-serif text-white/60 italic">
            {getGreeting(now.hour())}
          </span>{" "}
          <span className="font-semibold">{name}</span>
        </h1>
        <p className="text-base text-white/50">
          {ranToday
            ? "Job done. See you tomorrow."
            : "It's a good day to go for a run."}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {/* Current streak: the hero metric */}
        <article className="glass relative col-span-2 flex min-h-44 flex-col justify-between overflow-hidden rounded-3xl p-5">
          <div className="absolute right-0 bottom-0 w-3/5 opacity-70 [mask-image:linear-gradient(to_right,transparent,black_45%)]">
            <Sparkline
              data={streakHistory.length > 1 ? streakHistory : [0, 0]}
              h={72}
              curveType="monotone"
              color="accent.4"
              fillOpacity={0.25}
              strokeWidth={1.5}
              withGradient
            />
          </div>
          <div className="relative flex items-start justify-between gap-3">
            <p className="eyebrow pt-1">Current streak</p>
            <div className="flex flex-col items-end gap-1.5">
              <span
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                  ranToday ? "bg-accent/15 text-accent" : "bg-white/8 text-fg-muted"
                }`}
              >
                {status.icon}
                {status.text}
              </span>
              {recentMilestones.length > 0 && (
                <Link
                  href="/profile#milestones"
                  className="flex cursor-pointer items-center gap-1 rounded-full bg-accent py-1 pr-2.5 pl-2 text-xs font-semibold text-ink shadow-[0_0_20px_rgb(255_138_61/0.35)] transition-transform active:scale-95"
                >
                  <IconMedal size={14} />
                  New milestone · {recentMilestones[0].label}
                  {recentMilestones.length > 1 && (
                    <span className="ml-0.5 rounded-full bg-ink/15 px-1.5 font-mono text-[10px]">
                      +{recentMilestones.length - 1}
                    </span>
                  )}
                </Link>
              )}
            </div>
          </div>
          <div className="relative flex items-baseline gap-2">
            <span className="font-mono text-7xl leading-none font-medium tracking-tighter text-accent tabular-nums [text-shadow:0_0_32px_rgb(255_138_61/0.35)]">
              {currentStreak}
            </span>
            <span className="text-lg text-white/60">
              {pluralize("day", currentStreak)}
            </span>
          </div>
        </article>

        {/* Longest streak with progress towards it */}
        <article className="glass flex flex-col justify-between gap-4 rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <p className="eyebrow">Longest</p>
            <IconTrophy size={16} className="text-accent" />
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-4xl leading-none font-medium tracking-tighter text-white tabular-nums">
                {longestStreak}
              </span>
              <span className="text-sm text-white/50">
                {pluralize("day", longestStreak)}
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="h-1 overflow-hidden rounded-full bg-white/8">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-700"
                  style={{ width: `${recordProgress * 100}%` }}
                />
              </div>
              <p className="text-xs text-white/50">
                {isRecord
                  ? "You're on your best streak"
                  : `${toRecord} ${pluralize("day", toRecord)} to your record`}
              </p>
            </div>
          </div>
        </article>

        {/* This year */}
        <article className="glass flex flex-col justify-between gap-4 rounded-3xl p-5">
          <p className="eyebrow">{now.year()}</p>
          <div className="flex flex-col gap-3">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-4xl leading-none font-medium tracking-tighter text-white tabular-nums">
                {yearRuns.length}
              </span>
              <span className="text-sm text-white/50">
                {pluralize("run", yearRuns.length)}
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="h-1 overflow-hidden rounded-full bg-white/8">
                <div
                  className="h-full rounded-full bg-white/70 transition-all duration-700"
                  style={{ width: `${yearRate}%` }}
                />
              </div>
              <p className="text-xs text-white/50">
                {yearRate}% of {dayOfYear} days
              </p>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
