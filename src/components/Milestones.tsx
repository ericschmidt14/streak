import {
  IconCalendarCheck,
  IconCalendarWeek,
  IconFlame,
  IconRun,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import { RunData } from "@/lib/interfaces";
import { getMilestones, isNewMilestone, MilestoneKey } from "@/lib/milestones";

const iconComponents = {
  runs: IconRun,
  streak: IconFlame,
  weeks: IconCalendarWeek,
  months: IconCalendarCheck,
} satisfies Record<MilestoneKey, unknown>;

export function MilestoneIcon({
  kind,
  size = 18,
  stroke,
}: {
  kind: MilestoneKey;
  size?: number;
  stroke?: number;
}) {
  const Icon = iconComponents[kind];
  return <Icon size={size} stroke={stroke} />;
}

/** Short date; the year is only shown when it isn't the current one. */
function formatDate(date: string) {
  const d = dayjs(date);
  return d.format(d.year() === dayjs().year() ? "D MMM" : "D MMM YYYY");
}

export default function Milestones({ runs }: { runs: RunData[] }) {
  const categories = getMilestones(runs);
  const unlocked = categories.reduce((sum, c) => sum + c.reached.length, 0);
  const total = categories.reduce((sum, c) => sum + c.tiers.length, 0);

  return (
    <div id="milestones" className="flex scroll-mt-24 flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-sm font-medium text-white/80">Milestones</h3>
        <p className="eyebrow">
          {unlocked}/{total} unlocked
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {categories.map((c) => {
          const latest = c.reached[c.reached.length - 1];
          const isNew = latest && isNewMilestone(latest.date);
          const [singular, plural] = c.unit;
          const unit = (n: number) => (n === 1 ? singular : plural);
          const previousTier = latest?.tier ?? 0;
          const progress = c.next
            ? (c.value - previousTier) / (c.next - previousTier)
            : 1;

          return (
            <article
              key={c.key}
              className="tile flex flex-col gap-4 rounded-2xl p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`flex size-8 items-center justify-center rounded-full ${
                      latest
                        ? "bg-accent/15 text-accent"
                        : "bg-white/5 text-fg-faint"
                    }`}
                  >
                    <MilestoneIcon kind={c.key} />
                  </span>
                  <p className="eyebrow">{c.label}</p>
                </div>
                {isNew && (
                  <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold tracking-wide text-ink uppercase">
                    New
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-3xl leading-none font-medium tracking-tighter text-white tabular-nums">
                  {c.value}
                </span>
                <span className="text-sm text-fg-subtle">{unit(c.value)}</span>
              </div>

              {/* One pip per tier; reached tiers are filled */}
              <div className="flex gap-1.5">
                {c.tiers.map((tier) => {
                  const reached = c.value >= tier;
                  const isNext = tier === c.next;
                  return (
                    <div
                      key={tier}
                      className="flex flex-1 flex-col gap-1.5"
                      title={`${tier} ${unit(tier)}`}
                    >
                      <div className="h-1 overflow-hidden rounded-full bg-white/8">
                        <div
                          className="h-full rounded-full bg-accent transition-all duration-700"
                          style={{
                            width: reached
                              ? "100%"
                              : isNext
                                ? `${progress * 100}%`
                                : "0%",
                            opacity: reached ? 1 : 0.5,
                          }}
                        />
                      </div>
                      <span
                        className={`font-mono text-[10px] tabular-nums ${
                          reached ? "text-accent" : "text-fg-faint"
                        }`}
                      >
                        {tier}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs text-fg-subtle">
                {!latest && c.next ? (
                  <>
                    Unlocks at{" "}
                    <span className="text-fg-muted">
                      {c.next} {unit(c.next)}
                    </span>
                  </>
                ) : c.next ? (
                  <>
                    <span className="text-fg-muted">
                      {c.next - c.value} {unit(c.next - c.value)}
                    </span>{" "}
                    to {c.next}
                    {latest &&
                      ` · ${latest.tier} reached ${formatDate(latest.date)}`}
                  </>
                ) : (
                  <span className="text-accent">
                    All tiers unlocked · {formatDate(latest.date)}
                  </span>
                )}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
