import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { AdminConsoleClient } from "@/components/admin/AdminConsoleClient";

export const metadata: Metadata = {
  title: "Admin Console",
  description: "Role-guarded PawNir moderation and audit console.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <PageShell>
      <div className="mb-8 max-w-2xl space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Operations
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Admin Console
        </h1>
        <p className="text-base text-muted-foreground">
          Moderation, directory verification, and immutable audit logging for authorized PawNir administrators.
        </p>
      </div>
      <AdminConsoleClient />
    </PageShell>
  );
}
