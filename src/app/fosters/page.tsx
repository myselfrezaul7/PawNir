import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { FostersClient } from "@/components/fosters/FostersClient";
import { FOSTERS, FOSTER_STATS } from "@/data/fosters";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

const DESCRIPTION = `Discover ${FOSTER_STATS.total} animal shelters, pet foster homes, and boarding services from Google Maps across all ${FOSTER_STATS.divisionsCovered} divisions of Bangladesh.`;

export const metadata: Metadata = buildPageMetadata({
  title: "Fosters & Animal Shelters Across Bangladesh",
  ogTitle: "Fosters, Shelters & Pet Boarding | PawNir",
  description: DESCRIPTION,
  path: "/fosters",
  keywords: [
    "animal shelters Bangladesh",
    "pet foster homes Dhaka",
    "cat boarding Bangladesh",
    "dog rescue shelter",
    "pet boarding divisions",
  ],
});

export default function FostersPage() {
  const featuredShelters = FOSTERS.filter((f) => f.verified).slice(0, 15);
  const collectionJsonLd = buildCollectionPageJsonLd({
    name: "Fosters, Animal Shelters & Boarding in Bangladesh",
    description: DESCRIPTION,
    path: "/fosters",
    items: featuredShelters.map((item) => ({
      name: `${item.name} (${item.city})`,
      url: `/fosters?q=${encodeURIComponent(item.name)}`,
      description: `${item.category} · ${item.address}`,
    })),
  });

  return (
    <PageShell>
      <JsonLd data={collectionJsonLd} />
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Fosters & Shelters", path: "/fosters" }])} />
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
