import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { FostersClient } from "@/components/fosters/FostersClient";
import { FOSTER_STATS } from "@/data/fosters";

export const metadata: Metadata = {
  title: "Fosters & Animal Shelters Across Bangladesh",
  description: `Discover ${FOSTER_STATS.total} animal shelters, pet foster homes, and boarding services from Google Maps across all ${FOSTER_STATS.divisionsCovered} divisions of Bangladesh.`,
  alternates: { canonical: "https://pawnir.com/fosters" },
};

export default function FostersPage() {
  return (
    <PageShell>
      <div className="mb-8 max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
          {FOSTER_STATS.total} Listings · {FOSTER_STATS.divisionsCovered} Divisions · Google Maps
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Fosters &amp; Shelters
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Animal rescue shelters, foster homes, and boarding spaces gathered from Google Maps across Bangladesh — with verified phone numbers where available and direct map directions.
        </p>
      </div>
      <FostersClient />
    </PageShell>
  );
}
