import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { ResourcesClient } from "@/components/resources/ResourcesClient";

export const metadata: Metadata = {
  title: "Care Library & Resources",
  description:
    "Unified dog and cat care library for Bangladesh covering checklists, nutrition, toxic food safety, and emergency veterinary access.",
  alternates: { canonical: "https://pawnir.com/resources" },
};

export default function ResourcesPage() {
  return (
    <PageShell>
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
