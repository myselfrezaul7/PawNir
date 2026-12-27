"use client";

import { useMemo, useState } from "react";
import { Cat, Dog, Heart, MapPin, Quote, Sparkles } from "lucide-react";
import { GlassCard, GlassTabs } from "@/components/liquid-glass";
import { useLanguage } from "@/contexts/LanguageContext";
import { HAPPY_TAILS, type HappyTailStory } from "@/data/animals";
import { BeforeAfterSlider } from "./BeforeAfterSlider";

type SpeciesFilter = "all" | "dog" | "cat";

interface SpeciesMeta {
  label: string;
  icon: typeof Dog;
  badge: string;
  iconWrap: string;
}

function getSpeciesMeta(
  species: HappyTailStory["species"],
  labels: { dog: string; cat: string },
): SpeciesMeta {
  if (species === "cat") {
    return {
      label: labels.cat,
      icon: Cat,
      badge: "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300",
      iconWrap: "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300",
    };
  }
  return {
    label: labels.dog,
    icon: Dog,
    badge: "bg-amber-600/15 text-amber-800 dark:text-amber-300",
    iconWrap: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  };
}

export function SuccessStories({ className = "" }: { className?: string }) {
  const { t } = useLanguage();
  const [species, setSpecies] = useState<SpeciesFilter>("all");

  const labels = useMemo(
    () => ({ dog: t.stories.dogBadge, cat: t.stories.catBadge }),
    [t],
  );

  const filteredStories = useMemo(
    () =>
      species === "all"
        ? HAPPY_TAILS
        : HAPPY_TAILS.filter((story) => story.species === species),
    [species],
  );

  const featured = filteredStories[0] ?? HAPPY_TAILS[0];
  const featuredMeta = getSpeciesMeta(featured.species, labels);
  const FeaturedIcon = featuredMeta.icon;

  return (
    <section
      id="stories"
      aria-labelledby="stories-heading"
      className={`mt-14 min-w-0 sm:mt-20 ${className}`.trim()}
    >
      {/* Header + species filter tabs */}
      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            <Sparkles
              aria-hidden="true"
              className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400"
            />
            {t.stories.eyebrow}
          </p>
          <h2
            id="stories-heading"
            className="mt-1.5 break-words font-display text-2xl font-bold tracking-tight sm:text-3xl"
          >
            {t.stories.title}
          </h2>
          <p className="mt-2 max-w-2xl break-words text-sm leading-relaxed text-muted-foreground">
            {t.stories.subtitle}
          </p>
        </div>

        <div className="max-w-full overflow-x-auto">
          <GlassTabs<SpeciesFilter>
            aria-label={t.stories.eyebrow}
            value={species}
            onValueChange={setSpecies}
            options={[
              { value: "all", label: t.stories.tabAll },
              { value: "dog", label: t.stories.tabDogs, icon: <Dog className="size-3.5" /> },
              { value: "cat", label: t.stories.tabCats, icon: <Cat className="size-3.5" /> },
            ]}
          />
        </div>
      </div>

      {/* Featured before/after rescue-to-home comparison */}
      <div className="mt-6 grid min-w-0 gap-5 sm:mt-8 lg:grid-cols-12">
        <BeforeAfterSlider
          className="lg:col-span-7"
          caption={`${featured.petName} · ${t.stories.before} → ${t.stories.after}`}
        />

        <GlassCard className="flex h-full min-w-0 flex-col justify-between gap-4 rounded-2xl border border-border/70 p-5 sm:p-6 lg:col-span-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-emerald-600/15 px-2.5 py-1 text-[11px] font-semibold leading-snug text-emerald-700 dark:text-emerald-300">
                <Sparkles aria-hidden="true" className="size-3.5 shrink-0" />
                <span className="min-w-0 break-words">{t.stories.featuredBadge}</span>
              </span>
              <span
                className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-snug ${featuredMeta.badge}`}
              >
                <FeaturedIcon aria-hidden="true" className="size-3.5 shrink-0" />
                <span className="min-w-0 break-words">{featuredMeta.label}</span>
              </span>
            </div>

            <h3 className="mt-4 break-words font-display text-2xl font-bold tracking-tight">
              {featured.petName}
            </h3>

            <blockquote className="mt-3 min-w-0 rounded-2xl border border-border/70 bg-surface p-3.5 text-sm leading-relaxed text-foreground sm:p-4">
              <Quote
                aria-hidden="true"
                className="mb-1.5 size-4 text-emerald-600 dark:text-emerald-400"
              />
              <p className="break-words">{featured.quote}</p>
            </blockquote>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-foreground">
                <Heart
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-rose-600 dark:text-rose-400"
                />
                <span className="min-w-0 break-words">
                  {t.stories.adopterPrefix} {featured.adopter}
                </span>
              </span>
              {featured.area && (
                <span className="inline-flex min-w-0 items-center gap-1">
                  <MapPin aria-hidden="true" className="size-3 shrink-0" />
                  <span className="min-w-0 break-words">{featured.area}</span>
                </span>
              )}
            </div>
          </div>

          <p className="flex items-start gap-2 rounded-2xl border border-border/70 bg-surface px-3 py-2 text-xs leading-relaxed text-muted-foreground">
            <Sparkles
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-amber-600 dark:text-amber-400"
            />
            <span className="min-w-0 break-words">{t.stories.illustrativeNote}</span>
          </p>
        </GlassCard>
      </div>

      {/* Unified Happy Tails grid */}
      <div className="mt-4 grid min-w-0 gap-4 sm:mt-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredStories.map((story) => {
          const meta = getSpeciesMeta(story.species, labels);
          const SpeciesIcon = meta.icon;
          return (
            <GlassCard
              key={story.id}
              className="flex h-full min-w-0 flex-col justify-between gap-3 rounded-2xl border border-border/70 p-4 sm:p-5"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <span
                    className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl ${meta.iconWrap}`}
                  >
                    <SpeciesIcon aria-hidden="true" className="size-5" />
                  </span>
                  <span
                    className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-snug ${meta.badge}`}
                  >
                    <SpeciesIcon aria-hidden="true" className="size-3.5 shrink-0" />
                    <span className="min-w-0 break-words">{meta.label}</span>
                  </span>
                </div>

                <h3 className="mt-3 break-words font-display text-lg font-semibold leading-snug">
                  {story.petName}
                </h3>

                <blockquote className="mt-2 min-w-0 break-words text-sm leading-relaxed text-muted-foreground">
                  <Quote
                    aria-hidden="true"
                    className="mr-1 inline size-3.5 -translate-y-0.5 text-emerald-600 dark:text-emerald-400"
                  />
                  {story.quote}
                </blockquote>
              </div>

              <div className="min-w-0 border-t border-border/60 pt-3">
                <p className="flex items-start gap-1.5 text-xs font-semibold text-foreground">
                  <Heart
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0 text-rose-600 dark:text-rose-400"
                  />
                  <span className="min-w-0 break-words">
                    {t.stories.adopterPrefix}{" "}
                    <span className="font-normal text-muted-foreground">{story.adopter}</span>
                  </span>
                </p>
                {(story.area || story.durationLabel) && (
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] leading-relaxed text-muted-foreground">
                    {story.area && (
                      <span className="inline-flex min-w-0 items-center gap-1">
                        <MapPin aria-hidden="true" className="size-3 shrink-0" />
                        <span className="min-w-0 break-words">{story.area}</span>
                      </span>
                    )}
                    {story.durationLabel && (
                      <span className="min-w-0 break-words">{story.durationLabel}</span>
                    )}
                  </p>
                )}
              </div>
            </GlassCard>
          );
        })}
      </div>
    </section>
  );
}

export default SuccessStories;
