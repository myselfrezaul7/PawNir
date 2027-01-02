import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { DonateClient } from "@/components/donate/DonateClient";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Support Rescue Funds",
  description:
    "Transparent rescue funds for Dog, Cat, and General Emergency care in Bangladesh with itemized vet costs and direct pledge coordination.",
  path: "/donate",
  keywords: [
    "donate animal rescue Bangladesh",
    "street dog medical fund Dhaka",
    "cat rescue donation Bangladesh",
    "PawNir rescue fund",
  ],
});

export default function DonatePage() {
  return (
    <PageShell>
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Donate", path: "/donate" }])} />
      <div className="mb-8 max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-600 dark:text-rose-400">
          Transparent Care
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Support Rescue Funds
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Every taka helps stabilize injured street animals, fund anti-rabies drives, and cover recovery care across Bangladesh.
        </p>
      </div>
      <DonateClient />
    </PageShell>
  );
}
