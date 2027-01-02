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
  "Unified dog and cat care library for Bangladesh covering checklists, nutrition, toxic food safety, and emergency veterinary access.";

export const metadata: Metadata = buildPageMetadata({
  title: "Care Library & Resources",
  description: DESCRIPTION,
  path: "/resources",
  keywords: [
    "pet care library Bangladesh",
    "dog nutrition guide Dhaka",
    "cat toxic foods Bangladesh",
    "new puppy checklist",
    "new kitten checklist",
  ],
});

export default function ResourcesPage() {
  return (
    <PageShell>
      <JsonLd
        data={buildCollectionPageJsonLd({
          name: "PawNir Care Library & Pet Guides",
          description: DESCRIPTION,
          path: "/resources",
          items: CARE_RESOURCES.map((g) => ({
            name: g.title,
            url: `/guides/${g.slug}`,
            description: g.summary,
          })),
        })}
      />
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Care Library", path: "/resources" }])} />
      <div className="mb-8 max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
          Knowledge Hub
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Care Library
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Practical guides merged from Kuttawaala and Catwaala to help Bangladesh&apos;s street animals and home companions thrive.
        </p>
      </div>
      <ResourcesClient />
    </PageShell>
  );
}
