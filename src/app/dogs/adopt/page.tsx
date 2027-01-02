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
  "Adopt a rescued Deshi dog or puppy across Dhaka and all 64 districts. Zero adoption fees, direct rescuer contact, and responsible adoption guidelines on PawNir.";

export const metadata: Metadata = buildPageMetadata({
  title: "Adopt a Dog in Bangladesh — Free Rescue Adoption",
  description: DESCRIPTION,
  path: "/dogs/adopt",
  keywords: [
    "adopt a dog Bangladesh",
    "Deshi puppy adoption Dhaka",
    "free street dog adoption",
    "Kuttawaala adoption",
  ],
});

export default function DogsAdoptPage() {
  const dogs = ANIMALS.filter((a) => a.species === "dog");
  const collectionJsonLd = buildCollectionPageJsonLd({
    name: "Adopt a Rescued Dog in Bangladesh",
    description: DESCRIPTION,
    path: "/dogs/adopt",
    items: dogs.map((dog) => ({
      name: `${dog.name} — ${dog.breed} (${dog.area})`,
      url: `/adopt/${dog.id}`,
      description: dog.description,
    })),
  });

  return (
    <PageShell>
      <JsonLd data={collectionJsonLd} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Dogs", path: "/dogs" },
          { name: "Adopt a Dog", path: "/dogs/adopt" },
        ])}
      />
      <section className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/15 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <HeartHandshake className="size-3.5" /> Adopt, Don&apos;t Shop
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Adopt a rescued dog.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
          All adoptions on PawNir are 100% free and connect you directly with individual rescuers
          and fosters across Bangladesh.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <GlassLinkButton
            href={COMMUNITY_BRIDGES.dogs.groupUrl}
            external
            material="tinted"
            className="min-h-11 w-full justify-center bg-emerald-700 text-white hover:bg-emerald-800 sm:w-auto dark:bg-emerald-600"
          >
            Browse 17K+ Group Posts <ArrowUpRight className="size-4" />
          </GlassLinkButton>
          <GlassLinkButton
            href="/guides/new-dog-checklist"
            className="min-h-11 w-full justify-center sm:w-auto"
          >
            New Dog Checklist
          </GlassLinkButton>
        </div>
      </section>

      <section className="mt-10 grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {dogs.map((dog) => (
          <div key={dog.id} className="glass-tile gpu-card flex flex-col justify-between rounded-2xl border border-border/70 p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold">{dog.name}</h2>
                <span className="rounded-full bg-emerald-600/15 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-emerald-700 dark:text-emerald-300">
                  {dog.status}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-muted-foreground">
                {dog.breed} · {dog.age} · {dog.area}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{dog.description}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
              {dog.vaccinated && (
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="size-3.5 text-emerald-600" /> Vaccinated
                </span>
              )}
              {dog.neutered && (
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="size-3.5 text-emerald-600" /> Neutered
                </span>
              )}
            </div>
          </div>
        ))}
      </section>
    </PageShell>
  );
}
