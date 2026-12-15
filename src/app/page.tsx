import AppShell from "@/components/AppShell";
import Hero from "@/components/Hero";
import YearPanel from "@/components/YearPanel";

export default function Home() {
  return (
    <AppShell>
      <Hero />
      <YearPanel />
    </AppShell>
  );
}
