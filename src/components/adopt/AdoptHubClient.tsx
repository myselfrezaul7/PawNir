"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Cat, CheckCircle2, Dog, FileText, HeartHandshake } from "lucide-react";
import { GlassTabs } from "@/components/liquid-glass";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";
import { ANIMALS, COMMUNITY_BRIDGES, type AnimalSpecies } from "@/data/animals";

type FilterSpecies = "all" | AnimalSpecies;

export function AdoptHubClient() {
  const [species, setSpecies] = useState<FilterSpecies>("all");
  const [vaccinatedOnly, setVaccinatedOnly] = useState(false);

  const listings = useMemo(() => {
    return ANIMALS.filter((a) => {
      if (species !== "all" && a.species !== species) return false;
      if (vaccinatedOnly && !a.vaccinated) return false;
      return true;
    });
  }, [species, vaccinatedOnly]);

  return (
    <div className="space-y-8">
      {/* Species Tabs & Quick Actions */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="max-w-full overflow-x-auto">
          <GlassTabs<FilterSpecies>
            aria-label="Filter adoptions by species"
            value={species}
            onValueChange={setSpecies}
            options={[
              { value: "all", label: "All Pets" },
              { value: "dog", label: "Dogs", icon: <Dog className="size-3.5" /> },
              { value: "cat", label: "Cats", icon: <Cat className="size-3.5" /> },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={vaccinatedOnly}
            onClick={() => setVaccinatedOnly((v) => !v)}
            className={`min-h-10 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
              vaccinatedOnly
                ? "border-emerald-600 bg-emerald-600/12 text-emerald-700 dark:text-emerald-300"
                : "border-border bg-surface text-muted-foreground hover:text-foreground"
            }`}
          >
            Vaccinated only
          </button>
          <GlassLinkButton href="/adoption-form" className="min-h-10">
            <FileText className="size-3.5" /> Printable Agreement
          </GlassLinkButton>
        </div>
      </div>

      {/* Listings Grid */}
      {listings.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center">
          <HeartHandshake className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">No listings match your current filter.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((pet) => (
            <Link
              key={pet.id}
              href={`/adopt/${pet.id}`}
              className="gpu-card group flex h-full min-w-0 flex-col justify-between rounded-2xl border border-border/80 bg-surface p-5 hover:border-emerald-600/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold capitalize">
                    {pet.species === "dog" ? (
                      <Dog className="size-3" />
                    ) : (
                      <Cat className="size-3" />
                    )}
                    {pet.species}
                  </span>
                  <span className="rounded-full bg-emerald-600/12 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-emerald-700 dark:text-emerald-300">
                    {pet.status}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-xl font-bold group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                  {pet.name}
                </h2>
                <p className="mt-1 text-xs font-medium text-muted-foreground">
                  {pet.breed} · {pet.age} · {pet.area}
                </p>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                  {pet.description}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                <div className="flex flex-wrap gap-2.5">
                  {pet.vaccinated && (
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="size-3.5 text-emerald-600" /> Vaccinated
                    </span>
                  )}
                  {pet.neutered && (
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="size-3.5 text-emerald-600" /> Neutered
                    </span>
                  )}
                </div>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  Apply →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Community Bridges */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border/80 bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Dog Community
          </p>
          <h3 className="mt-1 font-display text-lg font-bold">{COMMUNITY_BRIDGES.dogs.name}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{COMMUNITY_BRIDGES.dogs.followers}</p>
          <a
            href={COMMUNITY_BRIDGES.dogs.groupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            Browse live dog rescues <ArrowUpRight className="size-4" />
          </a>
        </div>

        <div className="rounded-2xl border border-border/80 bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Cat Community
          </p>
          <h3 className="mt-1 font-display text-lg font-bold">{COMMUNITY_BRIDGES.cats.name}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{COMMUNITY_BRIDGES.cats.followers}</p>
          <a
            href={COMMUNITY_BRIDGES.cats.pageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            Browse live cat rescues <ArrowUpRight className="size-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
