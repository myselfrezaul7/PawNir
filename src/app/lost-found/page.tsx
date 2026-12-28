import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { LostFoundClient } from "@/components/lost-found/LostFoundClient";

export const metadata: Metadata = {
  title: "Lost & Found Pets Around You — Live Rescue Alerts",
  description:
    "Search recent lost, found, and injured dog and cat reports across Bangladesh. Subscribe to nearby area alerts and help reunite pets with their families.",
  alternates: { canonical: "https://pawnir.com/lost-found" },
};

export default function LostFoundPage() {
  return (
    <PageShell>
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
