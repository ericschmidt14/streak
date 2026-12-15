"use client";
import { useStreakContext } from "@/context/StreakContext";
import Dock from "./Dock";
import Loader from "./Loader";
import Login from "./Login";
import RunSheet from "./RunSheet";
import TopBar from "./TopBar";

/** Frame shared by every signed-in page: auth gate, top bar, dock, run sheet. */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useStreakContext();

  if (loading) {
    return <Loader />;
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="flex min-h-dvh w-full flex-col items-center">
      <TopBar />
      <main className="flex w-full max-w-5xl flex-col gap-6 px-4 pt-2 pb-36 md:gap-8 md:px-8">
        {children}
      </main>
      <Dock />
      <RunSheet />
    </div>
  );
}
