import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { ProfileClient } from "@/components/account/ProfileClient";

export const metadata: Metadata = {
  title: "Profile & Preferences",
  description: "Manage your PawNir account, language preference (EN/BN), and preferred district.",
  robots: { index: false, follow: false },
};

export default function ProfilePage() {
  return (
    <PageShell>
      <div className="mb-8 max-w-2xl space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">Profile</h1>
        <p className="text-base text-muted-foreground">
          Update your sign-in status, language, and default Bangladesh district.
        </p>
      </div>
      <ProfileClient />
    </PageShell>
  );
}
