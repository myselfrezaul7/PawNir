import type { Metadata } from "next";
import { SponsorAdBanner } from "@/components/home/SponsorAdBanner";
import { PageShell } from "@/components/layout/PageShell";
import { VetDirectoryClient } from "@/components/vet/VetDirectoryClient";
import { VET_STATS } from "@/data/vets";

export const metadata: Metadata = {
  title: "Find Verified Vets Across All 64 Districts of Bangladesh",
  description: `Search ${VET_STATS.totalClinics} verified private clinics, university teaching hospitals, and government veterinary centers across all 64 districts of Bangladesh. DLS Helpline: 16358.`,
  alternates: { canonical: "https://pawnir.com/vets" },
};

export default async function VetsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; emergency?: string }>;
}) {
  const params = await searchParams;
  const initialQuery = typeof params.q === "string" ? params.q.slice(0, 100) : "";
  const initialEmergency = params.emergency === "1" || params.emergency === "true";

  return (
    <PageShell>
      <section className="mb-8 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {VET_STATS.districtsCovered} Districts · 8 Divisions · Zero Fake Numbers
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Verified Veterinary Directory
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {VET_STATS.totalClinics} unique clinics merged from Kuttawaala and Catwaala, including{" "}
          {VET_STATS.emergencyCenters} emergency hospitals and all major university teaching clinics
          in Bangladesh.
        </p>
      </section>

      <VetDirectoryClient
        initialQuery={initialQuery}
        initialEmergency={initialEmergency}
      />

      <div className="mt-10">
        <SponsorAdBanner placement="vets" />
      </div>
    </PageShell>
  );
}
