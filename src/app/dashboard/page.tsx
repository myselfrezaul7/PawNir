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
      <DashboardClient />
    </PageShell>
  );
}
