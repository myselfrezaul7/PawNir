import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { ResourcesClient } from "@/components/resources/ResourcesClient";
import { CARE_RESOURCES } from "@/data/resources";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

const DESCRIPTION =
  "Practical pet care, Deshi dog diet, kitten checklists, toxic food safety, and emergency vet guides consolidated from Kuttawaala and Catwaala.";

export const metadata: Metadata = buildPageMetadata({
  title: "Dog & Cat Care Guides Library — Bangladesh",
  description: DESCRIPTION,
  path: "/guides",
  keywords: [
    "dog care guide Bangladesh",
    "cat care guide Dhaka",
    "Desi dog diet",
    "toxic foods for cats and dogs",
    "emergency vet list Bangladesh",
  ],
});

export default function GuidesPage() {
  return (
    <PageShell>
      <JsonLd
        data={buildCollectionPageJsonLd({
          name: "PawNir Dog & Cat Care Guides",
          description: DESCRIPTION,
          path: "/guides",
          items: CARE_RESOURCES.map((g) => ({
            name: g.title,
            url: `/guides/${g.slug}`,
            description: g.summary,
          })),
        })}
      />
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Care Guides", path: "/guides" }])} />

      <section className="mb-8 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
          Unified Knowledge Base
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Pet Care Guides
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Every essential dog and cat care guide from Kuttawaala and Catwaala preserved in one
          searchable library tailored for Bangladesh.
        </p>
      </section>

      <ResourcesClient />
    </PageShell>
  );
}

