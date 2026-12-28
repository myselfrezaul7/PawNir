import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { AdoptHubClient } from "@/components/adopt/AdoptHubClient";

export const metadata: Metadata = {
  title: "Adopt a Dog or Cat in Bangladesh — Free Rescue Adoption",
  description:
    "Browse rescued Deshi dogs, puppies, cats, and kittens across Bangladesh. Zero adoption fees, responsible screening, printable agreement, and direct rescuer connections.",
  alternates: { canonical: "https://pawnir.com/adopt" },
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
