import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { CARE_RESOURCES } from "@/data/resources";

export const metadata: Metadata = {
  title: "Dog & Cat Care Guides Library — Bangladesh",
  description:
    "Practical pet care, Deshi dog diet, kitten checklists, toxic food safety, and emergency vet guides consolidated from Kuttawaala and Catwaala.",
  alternates: { canonical: "https://pawnir.com/guides" },
};

export default function GuidesPage() {
  return (
    <PageShell>
      <section className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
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

      <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CARE_RESOURCES.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guides/${guide.slug}`}
            className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-emerald-600/50"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <BookOpen className="size-3.5" /> {guide.category}
                </span>
                <span className="capitalize">{guide.species === "all" ? "Dogs & Cats" : `${guide.species}s`}</span>
              </div>
              <h2 className="mt-3 font-display text-lg font-bold group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                {guide.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{guide.summary}</p>
            </div>
            <p className="mt-4 border-t border-border/60 pt-3 text-xs font-medium text-muted-foreground">
              {guide.readTime} · From {guide.legacySource}
            </p>
          </Link>
        ))}
      </section>
    </PageShell>
  );
}
