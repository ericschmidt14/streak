"use client";
import { Button, PasswordInput, TextInput } from "@mantine/core";
import {
  IconAlertCircle,
  IconAt,
  IconBrandGithub,
  IconLock,
  IconLogout,
  IconUser,
} from "@tabler/icons-react";
import { useState } from "react";
import { useStreakContext } from "@/context/StreakContext";
import { APP_VERSION } from "@/lib/config";
import Sheet from "./Sheet";

export default function SettingsSheet({
  opened,
  onClose,
}: {
  opened: boolean;
  onClose: () => void;
}) {
  const { user, error, updateUserDetails, signOut } = useStreakContext();
  const [displayName, setDisplayName] = useState<string>(
    user?.user_metadata.display_name ?? "",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <Sheet opened={opened} onClose={onClose} eyebrow="Account" title="Settings">
      <div className="flex flex-col gap-6">
        <form
          className="flex flex-col gap-4"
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
            label="Email"
            placeholder={user?.email ?? "New email"}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftSection={<IconAt size={18} />}
          />
          <PasswordInput
            size="md"
            label="New password"
            placeholder="Leave empty to keep current"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftSection={<IconLock size={18} />}
          />
          {error && (
            <p className="flex items-center gap-1.5 text-sm text-accent">
              <IconAlertCircle size={16} />
              {error.message}
            </p>
          )}
          <Button type="submit" size="md" variant="white" color="dark">
            Save changes
          </Button>
        </form>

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
      </div>
    </Sheet>
  );
}
