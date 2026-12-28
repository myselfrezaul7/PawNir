import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { FostersClient } from "@/components/fosters/FostersClient";

export const metadata: Metadata = {
  title: "Verified Foster & Shelter Network",
  description:
    "Find verified temporary foster homes and recovery shelters for rescued dogs and cats across Bangladesh with real reviews and map directions.",
  alternates: { canonical: "https://pawnir.com/fosters" },
};

export default function FostersPage() {
  return (
    <PageShell>
      <div className="mb-8 max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
          Temporary Recovery & Care
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Foster & Shelter Network
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Verified foster homes and safe recovery spaces across Dhaka and Chattogram with isolation readiness, capacity details, and community reviews.
        </p>
      </div>
      <FostersClient />
    </PageShell>
  );
}
