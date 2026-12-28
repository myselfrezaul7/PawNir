import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { DashboardClient } from "@/components/account/DashboardClient";

export const metadata: Metadata = {
  title: "Member Dashboard",
  description: "Manage your PawNir activity, pledges, donor registrations, and quick rescue actions.",
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  return (
    <PageShell>
      <div className="mb-8 max-w-2xl space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">Dashboard</h1>
        <p className="text-base text-muted-foreground">
          Your saved activity, pledges, and one-tap rescue tools in one place.
        </p>
      </div>
      <DashboardClient />
    </PageShell>
  );
}
