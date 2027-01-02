import type { Metadata } from "next";
import { ArrowUpRight, CheckCircle2, HeartHandshake } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";
import { ANIMALS, COMMUNITY_BRIDGES } from "@/data/animals";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

const DESCRIPTION =
  "Adopt a rescued Deshi cat or kitten across Dhaka and all 64 districts. Zero adoption fees, window-netting safety guidelines, and direct foster contact on PawNir.";

export const metadata: Metadata = buildPageMetadata({
  title: "Adopt a Cat in Bangladesh — Free Rescue Adoption",
  description: DESCRIPTION,
  path: "/cats/adopt",
  keywords: [
    "adopt a cat Bangladesh",
    "kitten adoption Dhaka",
    "free rescue cat adoption",
    "Catwaala adoption",
  ],
});

export default function CatsAdoptPage() {
  const cats = ANIMALS.filter((a) => a.species === "cat");
  const collectionJsonLd = buildCollectionPageJsonLd({
    name: "Adopt a Rescued Cat in Bangladesh",
    description: DESCRIPTION,
    path: "/cats/adopt",
    items: cats.map((cat) => ({
      name: `${cat.name} — ${cat.breed} (${cat.area})`,
      url: `/adopt/${cat.id}`,
      description: cat.description,
    })),
  });

  return (
    <PageShell>
      <JsonLd data={collectionJsonLd} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Cats", path: "/cats" },
          { name: "Adopt a Cat", path: "/cats/adopt" },
        ])}
      />
      <section className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/15 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <HeartHandshake className="size-3.5" /> Adopt, Don&apos;t Shop
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Adopt a rescued cat.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
          All adoptions on PawNir are 100% free. Please ensure balconies and windows are safely
          netted before bringing a rescued kitten or cat home.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <GlassLinkButton
            href={COMMUNITY_BRIDGES.cats.pageUrl}
            external
            material="tinted"
            className="min-h-11 w-full justify-center bg-emerald-700 text-white hover:bg-emerald-800 sm:w-auto dark:bg-emerald-600"
          >
            Browse 450K+ Community <ArrowUpRight className="size-4" />
          </GlassLinkButton>
          <GlassLinkButton
            href="/guides/new-kitten-checklist"
            className="min-h-11 w-full justify-center sm:w-auto"
          >
            New Kitten Checklist
          </GlassLinkButton>
        </div>
      </section>

      <section className="mt-10 grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {cats.map((cat) => (
          <div key={cat.id} className="glass-tile gpu-card flex flex-col justify-between rounded-2xl border border-border/70 p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold">{cat.name}</h2>
                <span className="rounded-full bg-emerald-600/15 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-emerald-700 dark:text-emerald-300">
                  {cat.status}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-muted-foreground">
                {cat.breed} · {cat.age} · {cat.area}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{cat.description}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
              {cat.vaccinated && (
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="size-3.5 text-emerald-600" /> Vaccinated
                </span>
              )}
              {cat.neutered && (
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="size-3.5 text-emerald-600" /> Neutered
                </span>
              )}
              {cat.indoorOnly && (
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="size-3.5 text-emerald-600" /> Indoor only
                </span>
              )}
            </div>
          </div>
        ))}
      </section>
    </PageShell>
  );
}
