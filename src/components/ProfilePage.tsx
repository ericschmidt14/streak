"use client";
import { Button, PasswordInput, TextInput } from "@mantine/core";
import {
  IconAlertCircle,
  IconArrowLeft,
  IconAt,
  IconBrandGithub,
  IconLock,
  IconLogout,
  IconUser,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import Link from "next/link";
import pluralize from "pluralize";
import { useState } from "react";
import { useStreakContext } from "@/context/StreakContext";
import { APP_VERSION } from "@/lib/config";
import { RunData } from "@/lib/interfaces";
import Milestones from "./Milestones";
import StatTile from "./StatTile";

function allTimeStats(runs: RunData[]) {
  if (runs.length === 0) return null;

  const first = dayjs(runs[0].date);
  const daysSinceFirst = dayjs().diff(first, "day") + 1;
  const weeks = Math.max(daysSinceFirst / 7, 1);
  const years = new Set(runs.map((r) => r.date.slice(0, 4))).size;

  return {
    first,
    runRate: Math.round((runs.length / daysSinceFirst) * 100),
    perWeek: Math.min(runs.length / weeks, 7).toFixed(1),
    years,
  };
}

export default function ProfilePage() {
  const { user, runs } = useStreakContext();
  const name = user?.user_metadata.display_name;
  const stats = allTimeStats(runs);

  return (
    <>
      <section className="flex flex-col gap-4 pt-2">
        <Link
          href="/"
          className="flex w-fit items-center gap-1.5 text-sm text-fg-subtle transition-colors hover:text-fg-muted"
        >
          <IconArrowLeft size={16} />
          Overview
        </Link>
        <div className="flex flex-col gap-1">
          <p className="eyebrow">
            {stats
              ? `Running since ${stats.first.format("MMMM YYYY")}`
              : "Profile"}
          </p>
          <h1 className="font-serif text-4xl leading-tight tracking-tight text-white md:text-5xl">
            {name || "Your profile"}
          </h1>
        </div>
      </section>

      {stats && (
        <section className="grid grid-cols-3 gap-3 md:gap-4">
          <StatTile surface="glass" label="Run rate" value={`${stats.runRate}%`} />
          <StatTile surface="glass" label="Per week" value={stats.perWeek} />
          <StatTile
            surface="glass"
            label="Active"
            value={stats.years}
            detail={pluralize("year", stats.years)}
          />
        </section>
      )}

      <section className="glass rounded-3xl p-4 md:p-6">
        <Milestones runs={runs} />
      </section>

      <AccountSection />
    </>
  );
}

function AccountSection() {
  const { user, error, updateUserDetails, signOut } = useStreakContext();
  const [displayName, setDisplayName] = useState<string>(
    user?.user_metadata.display_name ?? "",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <section className="glass flex flex-col gap-6 rounded-3xl p-4 md:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-sm font-medium text-white/80">Account</h3>
        <p className="eyebrow truncate">{user?.email}</p>
      </div>

      <form
        className="grid grid-cols-1 gap-4 md:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          updateUserDetails(displayName, email, password);
        }}
      >
        <TextInput
          size="md"
          label="Name"
          placeholder="Your name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          leftSection={<IconUser size={18} />}
        />
        <TextInput
          size="md"
          type="email"
          label="New email"
          placeholder={user?.email ?? "New email"}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leftSection={<IconAt size={18} />}
        />
        <PasswordInput
          size="md"
          label="New password"
          placeholder="Leave empty to keep"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          leftSection={<IconLock size={18} />}
        />
        {error && (
          <p className="flex items-center gap-1.5 text-sm text-accent md:col-span-3">
            <IconAlertCircle size={16} />
            {error.message}
          </p>
        )}
        <div className="flex flex-col-reverse gap-2 md:col-span-3 md:flex-row md:justify-between">
          <Button
            size="md"
            variant="subtle"
            color="gray"
            className="text-fg-muted"
            leftSection={<IconLogout size={18} />}
            onClick={() => signOut()}
          >
            Sign out
          </Button>
          <Button type="submit" size="md" variant="white" color="dark">
            Save changes
          </Button>
        </div>
      </form>

      <footer className="flex items-center justify-between border-t border-white/6 pt-4 text-xs text-fg-subtle">
        <a
          href="https://github.com/ericschmidt14/streak"
          className="flex items-center gap-1.5 font-mono transition-colors hover:text-fg-muted"
        >
          <IconBrandGithub size={14} />v{APP_VERSION}
        </a>
        <a
          href="mailto:streak@ericschmidt.de"
          className="transition-colors hover:text-fg-muted"
        >
          Created by E R I C S C H M I D T
        </a>
      </footer>
    </section>
  );
}
