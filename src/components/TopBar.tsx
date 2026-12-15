import dayjs from "dayjs";
import Link from "next/link";
import Logo from "./Logo";

export default function TopBar() {
  const today = dayjs();

  return (
    <header className="sticky top-0 z-30 w-full pt-[env(safe-area-inset-top)]">
      <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/80 to-transparent" />
      <div className="relative mx-auto flex max-w-5xl items-center justify-between px-4 py-4 md:px-8">
        <Link href="/" aria-label="Overview">
          <Logo withWordmark />
        </Link>
        <time
          dateTime={today.format("YYYY-MM-DD")}
          className="font-mono text-xs tracking-widest text-white/50 uppercase"
        >
          {today.format("ddd · D MMM")}
        </time>
      </div>
    </header>
  );
}
