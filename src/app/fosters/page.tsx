import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { FostersClient } from "@/components/fosters/FostersClient";
import { FOSTER_STATS } from "@/data/fosters";
import { SITE_OG_IMAGE, SITE_TWITTER_IMAGE } from "@/lib/seo";

const DESCRIPTION = `Discover ${FOSTER_STATS.total} animal shelters, pet foster homes, and boarding services from Google Maps across all ${FOSTER_STATS.divisionsCovered} divisions of Bangladesh.`;

export const metadata: Metadata = {
  title: "Fosters & Animal Shelters Across Bangladesh",
  description: DESCRIPTION,
  keywords: [
    "animal shelters Bangladesh",
    "pet foster homes Dhaka",
    "cat boarding Bangladesh",
    "dog rescue shelter",
    "pet boarding divisions",
  ],
  alternates: { canonical: "https://pawnir.com/fosters" },
  openGraph: {
    title: "Fosters, Shelters & Pet Boarding | PawNir",
    description: `Browse ${FOSTER_STATS.total} verified shelters, foster homes, and boarding listings across ${FOSTER_STATS.divisionsCovered} divisions with direct map directions.`,
    url: "https://pawnir.com/fosters",
    type: "website",
    images: [SITE_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fosters & Animal Shelters in Bangladesh | PawNir",
    description: `Find ${FOSTER_STATS.total} shelters and foster homes across ${FOSTER_STATS.divisionsCovered} divisions of Bangladesh.`,
    images: [SITE_TWITTER_IMAGE],
  },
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
