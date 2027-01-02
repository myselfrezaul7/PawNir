import type { Metadata } from "next";
import { SponsorAdBanner } from "@/components/home/SponsorAdBanner";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { VetDirectoryClient } from "@/components/vet/VetDirectoryClient";
import { VETS, VET_STATS } from "@/data/vets";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

const DESCRIPTION = `Search ${VET_STATS.totalClinics} verified private clinics, university teaching hospitals, and government veterinary centers across all 64 districts of Bangladesh. DLS Helpline: 16358.`;

export const metadata: Metadata = buildPageMetadata({
  title: "Find Verified Vets Across All 64 Districts of Bangladesh",
  ogTitle: "Verified Veterinary Directory — 64 Districts | PawNir",
  description: DESCRIPTION,
  path: "/vets",
  keywords: [
    "veterinary clinics Bangladesh",
    "24/7 emergency vet Dhaka",
    "government veterinary hospital",
    "DLS 16358",
    "64 district vets",
  ],
});

export default function VetsPage() {
  const featuredClinics = VETS.filter(
    (v) => v.emergency24h || v.type === "University",
  ).slice(0, 15);

  const collectionJsonLd = buildCollectionPageJsonLd({
    name: "Verified Veterinary Directory Across Bangladesh",
    description: DESCRIPTION,
    path: "/vets",
    items: featuredClinics.map((clinic) => ({
      name: `${clinic.name} (${clinic.district})`,
      url: `/vets?q=${encodeURIComponent(clinic.name)}`,
      description: `${clinic.type} clinic · ${clinic.hours} · ${clinic.phone}`,
    })),
  });

  return (
    <PageShell>
      <JsonLd data={collectionJsonLd} />
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Find a Vet", path: "/vets" }])} />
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

      <VetDirectoryClient />

      <div className="mt-10">
        <SponsorAdBanner placement="vets" />
      </div>
    </PageShell>
  );
}
