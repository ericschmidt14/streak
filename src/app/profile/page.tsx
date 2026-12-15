import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import ProfilePage from "@/components/ProfilePage";

export const metadata: Metadata = {
  title: "Profile · Streak",
};

export default function Profile() {
  return (
    <AppShell>
      <ProfilePage />
    </AppShell>
  );
}
