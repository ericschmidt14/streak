"use client";
import { MantineProvider } from "@mantine/core";
import { StreakProvider } from "@/context/StreakContext";
import { theme } from "@/lib/theme";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MantineProvider theme={theme} forceColorScheme="dark">
      <StreakProvider>{children}</StreakProvider>
    </MantineProvider>
  );
}
