import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { AdoptHubClient } from "@/components/adopt/AdoptHubClient";
import { SITE_OG_IMAGE, SITE_TWITTER_IMAGE } from "@/lib/seo";

const DESCRIPTION =
  "Browse rescued Deshi dogs, puppies, cats, and kittens across Bangladesh. Zero adoption fees, responsible screening, printable agreement, and direct rescuer connections.";

export const metadata: Metadata = {
  title: "Adopt a Dog or Cat in Bangladesh — Free Rescue Adoption",
  description: DESCRIPTION,
  keywords: [
    "adopt a dog Bangladesh",
    "adopt a cat Dhaka",
    "free pet adoption",
    "Deshi dog adoption",
    "rescue kittens Bangladesh",
  ],
  alternates: { canonical: "https://pawnir.com/adopt" },
  openGraph: {
    title: "Adopt a Rescued Dog or Cat — 100% Free | PawNir",
    description: DESCRIPTION,
    url: "https://pawnir.com/adopt",
    type: "website",
    images: [SITE_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Adopt a Dog or Cat in Bangladesh | PawNir",
    description:
      "Meet rescued Deshi dogs, puppies, cats, and kittens looking for a safe forever home — free adoption with direct rescuer contact.",
    images: [SITE_TWITTER_IMAGE],
  },
};

export default function AdoptPage() {
  return (
    <PageShell>
      <section className="mb-8 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Adopt, Don&apos;t Shop · 100% Free
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Adopt a rescued companion.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Every listing connects you directly with verified rescuers and fosters across Bangladesh.
        </p>
      </section>

      <AdoptHubClient />
    </PageShell>
  );
}
