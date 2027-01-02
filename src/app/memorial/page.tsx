import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { MemorialWallClient } from "@/components/memorial/MemorialWallClient";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Rainbow Bridge Memorial Wall",
  description:
    "A peaceful tribute wall honoring beloved dogs and cats across Bangladesh with glowing sky lanterns and community memories.",
  path: "/memorial",
  keywords: [
    "pet memorial Bangladesh",
    "Rainbow Bridge tribute",
    "dog and cat memorial PawNir",
  ],
});

export default function MemorialPage() {
  return (
    <PageShell>
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Memorial Wall", path: "/memorial" }])} />
      <div className="mb-8 max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400">
          In Loving Memory
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Rainbow Bridge Memorial
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Unifying tributes from Kuttawaala and Catwaala into one quiet corner for the dogs and cats we will always carry with us.
        </p>
      </div>
      <MemorialWallClient />
    </PageShell>
  );
}
