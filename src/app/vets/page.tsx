import type { Metadata } from "next";
import { SponsorAdBanner } from "@/components/home/SponsorAdBanner";
import { PageShell } from "@/components/layout/PageShell";
import { VetDirectoryClient } from "@/components/vet/VetDirectoryClient";
import { VET_STATS } from "@/data/vets";
import { SITE_OG_IMAGE, SITE_TWITTER_IMAGE } from "@/lib/seo";

const DESCRIPTION = `Search ${VET_STATS.totalClinics} verified private clinics, university teaching hospitals, and government veterinary centers across all 64 districts of Bangladesh. DLS Helpline: 16358.`;

export const metadata: Metadata = {
  title: "Find Verified Vets Across All 64 Districts of Bangladesh",
  description: DESCRIPTION,
  keywords: [
    "veterinary clinics Bangladesh",
    "24/7 emergency vet Dhaka",
    "government veterinary hospital",
    "DLS 16358",
    "64 district vets",
  ],
  alternates: { canonical: "https://pawnir.com/vets" },
  openGraph: {
    title: "Verified Veterinary Directory — 64 Districts | PawNir",
    description: `Find ${VET_STATS.totalClinics} verified vets and ${VET_STATS.emergencyCenters} emergency animal hospitals across all 64 districts of Bangladesh.`,
    url: "https://pawnir.com/vets",
    type: "website",
    images: [SITE_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Find Verified Vets Across Bangladesh | PawNir",
    description: `${VET_STATS.totalClinics} verified clinics, ${VET_STATS.emergencyCenters} emergency centers, and DLS helpline 16358 in one directory.`,
    images: [SITE_TWITTER_IMAGE],
  },
};

export default function VetsPage() {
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

      <VetDirectoryClient />

      <div className="mt-10">
        <SponsorAdBanner placement="vets" />
      </div>
    </PageShell>
  );
}
