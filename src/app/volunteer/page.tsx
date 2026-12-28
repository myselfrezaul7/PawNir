import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { VolunteerFormClient } from "@/components/volunteer/VolunteerFormClient";

export const metadata: Metadata = {
  title: "Volunteer — Rescue Squad",
  description:
    "Join PawNir's unified Rescue Squad for emergency transport, fostering, vaccination drives, and animal welfare across Bangladesh.",
  alternates: { canonical: "https://pawnir.com/volunteer" },
};

export default function VolunteerPage() {
  return (
    <PageShell>
      <div className="mb-8 max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
          Take Action
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Join the Rescue Squad
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Whether you have a weekend for vaccination drives or a quiet room for recovery fostering, your neighborhood needs compassionate hands.
        </p>
      </div>
      <VolunteerFormClient />
    </PageShell>
  );
}
