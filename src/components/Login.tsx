"use client";
import { useStreakContext } from "@/context/StreakContext";
import { isValidEmail } from "@/lib/utils";
import { Button, PasswordInput, TextInput } from "@mantine/core";
import {
  IconAlertCircle,
  IconArrowRight,
  IconAt,
  IconLock,
  IconUser,
} from "@tabler/icons-react";
import { useState } from "react";
import EffortDot from "./EffortDot";
import Logo from "./Logo";

export default function Login() {
  const { signIn, signUp, error } = useStreakContext();

  const [hasAccount, setHasAccount] = useState(true);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-center gap-10 px-4 py-12">
      <div className="flex flex-col items-center gap-6 text-center">
        <Logo size={32} withWordmark />
        <h1 className="font-serif text-5xl leading-[0.95] tracking-tight text-white md:text-6xl">
          Show up.
          <br />
          <span className="text-white/50 italic">Every day.</span>
        </h1>
        <div className="flex items-center gap-1.5" aria-hidden>
          {[1, 1, 3, 1, 5, 3, 1, 1].map((e, i) => (
            <EffortDot
              key={i}
              effort={e}
              tone={i > 6 ? "empty" : "current"}
              unit={2.5}
            />
          ))}
        </div>
      </div>

      <form
        className="glass flex w-full max-w-sm flex-col gap-6 rounded-3xl p-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (hasAccount) {
            signIn(email, password);
          } else {
            signUp(email, password, displayName);
          }
        }}
      >
        <div className="flex flex-col gap-1">
          <p className="eyebrow">
            {hasAccount ? "Welcome back" : "Get started"}
          </p>
          <h2 className="text-xl font-semibold tracking-tight text-white">
            {hasAccount ? "Sign in to your streak" : "Create your account"}
          </h2>
        </div>

        <div className="flex flex-col gap-4">
          {!hasAccount && (
            <TextInput
              size="md"
              label="Name"
              placeholder="What should we call you?"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              leftSection={<IconUser size={18} />}
              autoComplete="name"
            />
          )}
          <TextInput
            size="md"
            type="email"
            label="Email"
            placeholder="name@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftSection={<IconAt size={18} />}
            autoComplete="email"
          />
          <PasswordInput
            size="md"
            label="Password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftSection={<IconLock size={18} />}
            autoComplete={hasAccount ? "current-password" : "new-password"}
          />
          {error && (
            <p className="flex items-center gap-1.5 text-sm text-accent">
              <IconAlertCircle size={16} />
              {error.message}
            </p>
          )}
        </div>

        <Button
          size="md"
          type="submit"
          fullWidth
          rightSection={<IconArrowRight size={18} />}
          disabled={password.length < 6 || !isValidEmail(email)}
        >
          {hasAccount ? "Sign in" : "Create account"}
        </Button>
      </form>

      <p className="text-sm text-white/50">
        {hasAccount ? "No account yet?" : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => setHasAccount(!hasAccount)}
          className="cursor-pointer font-medium text-accent underline-offset-4 hover:underline"
        >
          {hasAccount ? "Sign up" : "Sign in"}
        </button>
      </p>
    </div>
  );
}
