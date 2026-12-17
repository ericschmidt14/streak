"use client";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MilestoneKey } from "@/lib/milestones";
import { MilestoneIcon } from "./Milestones";

const EXPAND_MS = 520;
const HOLD_MS = 1300;
/** Time on the checkmark before switching to the milestone. */
const CHECK_MS = 1150;
const MILESTONE_MS = 1900;
const FADE_MS = 350;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Full-screen "run logged" moment: the save button grows until the screen is
 * orange, a white checkmark draws itself, then everything fades away.
 */
export default function Celebration({
  from,
  title,
  subtitle,
  milestone,
  onCovered,
  onDone,
}: {
  /** Bounds of the button the orange grows out of. */
  from: DOMRect;
  title: string;
  subtitle?: string;
  /** Shown after the checkmark when the run unlocked a milestone. */
  milestone?: { kind: MilestoneKey; label: string; more: number };
  /** Called once the screen is fully orange, e.g. to close the sheet below. */
  onCovered: () => void;
  onDone: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"grow" | "check" | "milestone">("grow");
  const covered = useEffectEvent(onCovered);
  const done = useEffectEvent(onDone);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const run = async () => {
      if (reduce) {
        el.style.clipPath = "none";
        await el.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 150,
          fill: "forwards",
        }).finished;
      } else {
        const { top, right, bottom, left, height } = from;
        const start = `inset(${top}px ${window.innerWidth - right}px ${
          window.innerHeight - bottom
        }px ${left}px round ${height / 2}px)`;
        await el.animate(
          [
            { clipPath: start },
            { clipPath: "inset(0px 0px 0px 0px round 0px)" },
          ],
          {
            duration: EXPAND_MS,
            easing: "cubic-bezier(0.65, 0, 0.25, 1)",
            fill: "forwards",
          },
        ).finished;
      }
      if (cancelled) return;
      navigator.vibrate?.(12);
      covered();
      setPhase("check");

      if (milestone) {
        await wait(CHECK_MS);
        if (cancelled) return;
        setPhase("milestone");
        navigator.vibrate?.([12, 80, 12]);
        await wait(MILESTONE_MS);
      } else {
        await wait(HOLD_MS);
      }
      if (cancelled) return;
      await el.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: FADE_MS,
        easing: "ease-out",
        fill: "forwards",
      }).finished;
      if (!cancelled) done();
    };
    run();

    return () => {
      cancelled = true;
    };
    // The milestone is fixed for the lifetime of one celebration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from]);

  return createPortal(
    <div
      ref={ref}
      role="status"
      aria-live="polite"
      onClick={phase !== "grow" ? onDone : undefined}
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center gap-8 bg-accent text-white"
      style={{ clipPath: "inset(50% 50% 50% 50%)" }}
    >
      {phase === "milestone" && milestone && (
        <>
          <div className="relative flex size-32 items-center justify-center">
            <span className="absolute inset-0 animate-celebrate-ring rounded-full border-2 border-white [animation-delay:200ms]" />
            <span className="flex size-32 animate-celebrate-pop items-center justify-center rounded-full bg-white text-accent">
              <MilestoneIcon kind={milestone.kind} size={60} stroke={1.75} />
            </span>
          </div>
          <div className="flex animate-celebrate-rise flex-col items-center gap-3 text-center [animation-delay:150ms]">
            <p className="text-xs font-semibold tracking-[0.2em] text-white/85 uppercase">
              New milestone
            </p>
            <p className="font-serif text-5xl leading-none tracking-tight">
              {milestone.label}
            </p>
            {milestone.more > 0 && (
              <p className="text-sm font-medium text-white/85">
                +{milestone.more} more unlocked
              </p>
            )}
          </div>
        </>
      )}
      {phase === "check" && (
        <>
          <div className="relative flex size-32 items-center justify-center">
            <span className="absolute inset-0 animate-celebrate-ring rounded-full border-2 border-white" />
            <svg
              viewBox="0 0 96 96"
              className="size-32 animate-celebrate-pop"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <circle
                cx="48"
                cy="48"
                r="44"
                strokeWidth="4"
                pathLength={1}
                className="celebrate-draw"
                transform="rotate(-90 48 48)"
              />
              <path
                d="M30 49 L43 62 L67 36"
                strokeWidth="7"
                pathLength={1}
                className="celebrate-draw [animation-delay:280ms]"
              />
            </svg>
          </div>
          <div className="flex animate-celebrate-rise flex-col items-center gap-2 text-center">
            <p className="font-serif text-5xl leading-none tracking-tight">
              {title}
            </p>
            {subtitle && (
              <p className="text-sm font-medium tracking-wide text-white/85">
                {subtitle}
              </p>
            )}
          </div>
        </>
      )}
    </div>,
    document.body,
  );
}
