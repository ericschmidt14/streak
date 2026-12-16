"use client";
import { useStreakContext } from "@/context/StreakContext";
import { APP_VERSION } from "@/lib/config";
import { RunData } from "@/lib/interfaces";
import { isValidEmail } from "@/lib/utils";
import { Button, PasswordInput, TextInput } from "@mantine/core";
import {
  IconAlertCircle,
  IconAt,
  IconBrandGithub,
  IconCheck,
  IconChevronRight,
  IconLock,
  IconLogout,
  IconUser,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import pluralize from "pluralize";
import { useState } from "react";
import Milestones from "./Milestones";
import Sheet from "./Sheet";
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
      <section className="flex flex-col gap-1">
        <p className="eyebrow">
          {stats
            ? `Running since ${stats.first.format("MMMM YYYY")}`
            : "Profile"}
        </p>
        <h1 className="font-serif text-4xl leading-tight tracking-tight text-white md:text-5xl">
          {name || "Your profile"}
        </h1>
      </section>

      {stats && (
        <section className="grid grid-cols-3 gap-3 md:gap-4">
          <StatTile
            surface="glass"
            label="Run rate"
            value={`${stats.runRate}%`}
          />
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

type AccountField = "name" | "email" | "password";

const fieldTitles: Record<AccountField, string> = {
  name: "Change name",
  email: "Change email",
  password: "Change password",
};

function AccountSection() {
  const { user, signOut } = useStreakContext();
  const [editing, setEditing] = useState<AccountField | null>(null);
  // Keeps the title while the sheet animates closed.
  const [lastField, setLastField] = useState<AccountField>("name");

  const open = (field: AccountField) => {
    setLastField(field);
    setEditing(field);
  };

  const rows: {
    field: AccountField;
    label: string;
    value: string;
    icon: React.ReactNode;
  }[] = [
    {
      field: "name",
      label: "Name",
      value: user?.user_metadata.display_name || "Not set",
      icon: <IconUser size={18} />,
    },
    {
      field: "email",
      label: "Email",
      value: user?.email ?? "",
      icon: <IconAt size={18} />,
    },
    {
      field: "password",
      label: "Password",
      value: "••••••••",
      icon: <IconLock size={18} />,
    },
  ];

  return (
    <section className="glass flex flex-col gap-4 rounded-3xl p-4 md:p-6">
      <h3 className="text-sm font-medium text-white/80">Account</h3>

      <ul className="flex flex-col divide-y divide-white/6">
        {rows.map((row) => (
          <li key={row.field}>
            <button
              type="button"
              onClick={() => open(row.field)}
              className="group flex w-full cursor-pointer items-center gap-3 rounded-xl py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span className="text-fg-subtle">{row.icon}</span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-xs text-fg-subtle">{row.label}</span>
                <span className="truncate text-sm text-white">{row.value}</span>
              </span>
              <span className="text-xs font-medium text-fg-subtle transition-colors group-hover:text-accent">
                Change
              </span>
              <IconChevronRight
                size={16}
                className="text-fg-faint transition-colors group-hover:text-accent"
              />
            </button>
          </li>
        ))}
      </ul>

      <Button
        size="md"
        variant="subtle"
        color="gray"
        className="-ml-3 text-fg-muted"
        leftSection={<IconLogout size={18} />}
        onClick={() => signOut()}
      >
        Sign out
      </Button>

      <Sheet
        opened={editing !== null}
        onClose={() => setEditing(null)}
        eyebrow="Account"
        title={fieldTitles[editing ?? lastField]}
      >
        {editing && (
          <AccountForm
            key={editing}
            field={editing}
            onDone={() => setEditing(null)}
          />
        )}
      </Sheet>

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
          Created with ☕️ & 🖤 by E R I C S C H M I D T
        </a>
      </footer>
    </section>
  );
}

function AccountForm({
  field,
  onDone,
}: {
  field: AccountField;
  onDone: () => void;
}) {
  const { user, updateAccount } = useStreakContext();
  const currentName: string = user?.user_metadata.display_name ?? "";

  const [value, setValue] = useState(field === "name" ? currentName : "");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(false);

  const trimmed = value.trim();
  const valid =
    field === "name"
      ? trimmed !== "" && trimmed !== currentName
      : field === "email"
        ? isValidEmail(trimmed) && trimmed !== user?.email
        : value.length >= 6 && value === confirm;

  const mismatch = field === "password" && confirm !== "" && value !== confirm;

  if (emailSent) {
    return (
      <div className="flex flex-col gap-6">
        <p className="flex items-start gap-2 text-sm text-fg-muted">
          <IconCheck size={18} className="mt-0.5 shrink-0 text-accent" />
          <span>
            Check your inbox at <span className="text-white">{trimmed}</span>{" "}
            and confirm the change. Your email stays the same until then.
          </span>
        </p>
        <Button size="md" variant="white" color="dark" onClick={onDone}>
          Done
        </Button>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!valid) return;
        setSaving(true);
        const err = await updateAccount(
          field === "name"
            ? { displayName: trimmed }
            : field === "email"
              ? { email: trimmed }
              : { password: value },
        );
        setSaving(false);
        if (err) {
          setError(err.message);
        } else if (field === "email") {
          setEmailSent(true);
        } else {
          onDone();
        }
      }}
    >
      <div className="flex flex-col gap-4">
        {field === "name" && (
          <TextInput
            size="md"
            label="Name"
            placeholder="What should we call you?"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            leftSection={<IconUser size={18} />}
            autoComplete="name"
            data-autofocus
          />
        )}
        {field === "email" && (
          <>
            <p className="text-sm text-fg-muted">
              Currently <span className="text-white">{user?.email}</span>.
              We&apos;ll send a confirmation link to the new address.
            </p>
            <TextInput
              size="md"
              type="email"
              label="New email"
              placeholder="name@company.com"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              leftSection={<IconAt size={18} />}
              autoComplete="email"
              data-autofocus
            />
          </>
        )}
        {field === "password" && (
          <>
            <PasswordInput
              size="md"
              label="New password"
              placeholder="At least 6 characters"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              leftSection={<IconLock size={18} />}
              autoComplete="new-password"
              data-autofocus
            />
            <PasswordInput
              size="md"
              label="Repeat password"
              placeholder="Type it again"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              leftSection={<IconLock size={18} />}
              autoComplete="new-password"
              error={mismatch ? "Passwords don't match" : undefined}
            />
          </>
        )}
        {error && (
          <p className="flex items-center gap-1.5 text-sm text-accent">
            <IconAlertCircle size={16} />
            {error}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="md"
        fullWidth
        loading={saving}
        disabled={!valid}
      >
        {field === "email" ? "Send confirmation" : "Save"}
      </Button>
    </form>
  );
}
