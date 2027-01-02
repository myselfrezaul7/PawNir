import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { LostFoundClient } from "@/components/lost-found/LostFoundClient";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

const DESCRIPTION =
  "Search recent lost, found, and injured dog and cat reports across Bangladesh. Subscribe to nearby area alerts and help reunite pets with their families.";

export const metadata: Metadata = buildPageMetadata({
  title: "Lost & Found Pets Around You — Live Rescue Alerts",
  description: DESCRIPTION,
  path: "/lost-found",
  keywords: [
    "lost pet Bangladesh",
    "found dog Dhaka",
    "missing cat alert Bangladesh",
    "animal rescue alerts",
  ],
});

export default function LostFoundPage() {
  return (
    <PageShell>
      <JsonLd
        data={buildCollectionPageJsonLd({
          name: "Lost & Found Pet Alerts in Bangladesh",
          description: DESCRIPTION,
          path: "/lost-found",
        })}
      />
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Lost & Found", path: "/lost-found" }])} />
      <section className="mb-8 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Community Rescue Feed
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Lost &amp; Found Alerts
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Browse open nearby reports across Bangladesh, enable neighborhood alerts, or post an
          urgent rescue report.
        </p>
      </section>

      <LostFoundClient />
    </PageShell>
  );
}
