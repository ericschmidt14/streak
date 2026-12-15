"use client";
import { ActionIcon, SegmentedControl, Tooltip } from "@mantine/core";
import {
  IconCalendarMonth,
  IconChartBar,
  IconCheck,
  IconGripHorizontal,
  IconPlus,
  IconUserCircle,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useStreakContext } from "@/context/StreakContext";
import { ViewMode } from "@/lib/interfaces";
import { hasRunToday } from "@/lib/utils";

const views: { value: ViewMode; label: string; icon: React.ReactNode }[] = [
  { value: "grid", label: "Year grid", icon: <IconGripHorizontal size={20} /> },
  {
    value: "calendar",
    label: "Calendar",
    icon: <IconCalendarMonth size={20} />,
  },
  { value: "stats", label: "Statistics", icon: <IconChartBar size={20} /> },
];

/** Floating glass dock: view switcher, primary action and profile. */
export default function Dock() {
  const { runs, selectRun, view, setView } = useStreakContext();
  const pathname = usePathname();
  const router = useRouter();
  const onProfile = pathname === "/profile";

  const today = dayjs().format("YYYY-MM-DD");
  const ranToday = hasRunToday(runs);

  const openToday = () => {
    const existing = runs.find((r) => r.date === today);
    selectRun(existing ?? { date: today, effort: 1 });
  };

  return (
    <>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-[calc(1rem+var(--safe-bottom))] z-40 flex justify-center px-4"
      >
        <div className="glass-strong flex items-center gap-1 rounded-full p-1.5">
          <SegmentedControl
            // No segment is active while the profile page is open.
            value={onProfile ? "" : view}
            onChange={(v) => {
              setView(v as ViewMode);
              if (onProfile) router.push("/");
            }}
            radius="xl"
            withItemsBorders={false}
            classNames={{ root: "dock-switch" }}
            data={views.map((v) => ({
              value: v.value,
              label: (
                <Tooltip label={v.label} openDelay={400}>
                  <span aria-label={v.label} className="flex">
                    {v.icon}
                  </span>
                </Tooltip>
              ),
            }))}
          />

          <span className="mx-1 h-6 w-px bg-white/10" />

          <button
            type="button"
            onClick={openToday}
            className={`flex h-11 items-center gap-2 rounded-full pr-5 pl-4 text-sm font-semibold transition-all duration-200 active:scale-95 ${
              ranToday
                ? "bg-accent/12 text-accent hover:bg-accent/20"
                : "bg-accent text-ink shadow-[0_0_24px_rgb(255_138_61/0.35)] hover:bg-[#ffa46b]"
            }`}
          >
            {ranToday ? <IconCheck size={18} /> : <IconPlus size={18} />}
            {ranToday ? "Logged" : "Log run"}
          </button>

          <span className="mx-1 h-6 w-px bg-white/10" />

          <ActionIcon
            component={Link}
            href="/profile"
            size={44}
            radius="xl"
            variant="subtle"
            color="gray"
            aria-label="Profile"
            aria-current={onProfile ? "page" : undefined}
            className={
              onProfile
                ? "bg-white/10 text-accent hover:bg-white/10"
                : "text-fg-muted hover:text-fg"
            }
          >
            <IconUserCircle size={22} />
          </ActionIcon>
        </div>
      </nav>
    </>
  );
}
