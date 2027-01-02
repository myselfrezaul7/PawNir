"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  ArrowUpRight,
  Bird,
  Cat,
  CheckCircle2,
  Clock,
  Dog,
  FileText,
  Heart,
  HeartHandshake,
  MessageCircle,
  Rabbit,
} from "lucide-react";
import { GlassTabs } from "@/components/liquid-glass";
import { Switch } from "@/components/liquid-glass/controls/Switch";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { ANIMALS, COMMUNITY_BRIDGES } from "@/data/animals";

const emptySubscribe = () => () => {};

type FilterSpecies = "all" | "dog" | "cat";

export function AdoptHubClient() {
  const { profile, toggleFavorite } = useAuth();
  const { t } = useLanguage();
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [species, setSpecies] = useState<FilterSpecies>("all");
  const [vaccinatedOnly, setVaccinatedOnly] = useState(false);

  const listings = useMemo(() => {
    return ANIMALS.filter((a) => {
      if (species !== "all" && a.species !== species) return false;
      if (vaccinatedOnly && !a.vaccinated) return false;
      return true;
    });
  }, [species, vaccinatedOnly]);

  const pillars = [
    {
      icon: Clock,
      tone: "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400",
      title: t.adoptUI.pillar1Title,
      desc: t.adoptUI.pillar1Desc,
    },
    {
      icon: MessageCircle,
      tone: "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
      title: t.adoptUI.pillar2Title,
      desc: t.adoptUI.pillar2Desc,
    },
    {
      icon: Heart,
      tone: "border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-400",
      title: t.adoptUI.pillar3Title,
      desc: t.adoptUI.pillar3Desc,
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      <section className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {t.adoptUI.eyebrow}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          {t.adoptUI.title}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t.adoptUI.subtitle}
        </p>
      </section>

      {/* Species Tabs & Quick Actions — clean fit on 360px mobile (zero inner scrollbar) */}
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <GlassTabs<FilterSpecies>
          aria-label="Filter adoptions by species"
          size="sm"
          value={species}
          onValueChange={setSpecies}
          options={[
            { value: "all", label: t.adoptUI.all },
            { value: "dog", label: t.adoptUI.dogs, icon: <Dog className="size-3.5" /> },
            { value: "cat", label: t.adoptUI.cats, icon: <Cat className="size-3.5" /> },
          ]}
        />

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex min-h-10 items-center rounded-full border border-border/80 bg-surface/85 px-3">
            <Switch
              size="sm"
              color="#059669"
              theme={mounted && resolvedTheme === "dark" ? "dark" : "light"}
              checked={vaccinatedOnly}
              onChange={setVaccinatedOnly}
              label={t.dashboardUI.vaccinatedOnly}
              labelSide="right"
            />
          </div>
          <GlassLinkButton href="/adoption-form" className="min-h-10">
            <FileText className="size-3.5" /> {t.adoptUI.agreement}
          </GlassLinkButton>
        </div>
      </div>

      {/* Listings Grid FIRST — real adoptable pets immediately above the fold in 2-col mobile grid */}
      {listings.length === 0 ? (
        <div className="glass-tile rounded-[24px] p-10 text-center sm:rounded-[28px]">
          <HeartHandshake className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">{t.adoptUI.noMatch}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
          {listings.map((pet) => {
            const isFav = profile.favorites.includes(pet.id);
            const speciesLabel =
              pet.species === "dog"
                ? t.reportUI.dog
                : pet.species === "cat"
                  ? t.reportUI.cat
                  : pet.species === "rabbit"
                    ? t.reportUI.rabbit
                    : pet.species === "bird"
                      ? t.reportUI.bird
                      : pet.species;
            return (
              <article
                key={pet.id}
                className="glass-tile gpu-card group flex h-full min-w-0 flex-col justify-between rounded-[24px] p-3 sm:rounded-[28px] sm:p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold capitalize">
                      {pet.species === "dog" ? (
                        <Dog className="size-3" />
                      ) : pet.species === "cat" ? (
                        <Cat className="size-3" />
                      ) : pet.species === "rabbit" ? (
                        <Rabbit className="size-3" />
                      ) : (
                        <Bird className="size-3" />
                      )}
                      {speciesLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(pet.id, pet.name)}
                      aria-label={
                        isFav
                          ? `${t.vetsUI.removeFavorite}: ${pet.name}`
                          : `${t.vetsUI.savedFavorite}: ${pet.name}`
                      }
                      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border/70 bg-background/70 text-muted-foreground transition-colors hover:text-rose-500"
                    >
                      <Heart className={`size-3.5 ${isFav ? "fill-rose-500 text-rose-500" : ""}`} />
                    </button>
                  </div>

                  <Link href={`/adopt/${pet.id}`} className="block">
                    <h2 className="mt-2.5 font-display text-base font-bold group-hover:text-emerald-700 sm:text-xl dark:group-hover:text-emerald-400">
                      {pet.name}
                    </h2>
                    <p className="mt-0.5 line-clamp-1 text-[11px] font-medium text-muted-foreground sm:text-xs">
                      {pet.breed} · {pet.age}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground sm:mt-2 sm:line-clamp-3 sm:text-sm">
                      {pet.description}
                    </p>
                  </Link>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-[10px] text-muted-foreground sm:mt-4 sm:pt-3 sm:text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    {pet.vaccinated && (
                      <span className="inline-flex items-center gap-0.5">
                        <CheckCircle2 className="size-3 text-emerald-600" /> {t.adoptUI.vaccinated}
                      </span>
                    )}
                    {pet.neutered && (
                      <span className="inline-flex items-center gap-0.5">
                        <CheckCircle2 className="size-3 text-emerald-600" /> {t.adoptUI.neutered}
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/adopt/${pet.id}`}
                    className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    {t.adoptUI.applyArrow}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* 3-Pillar Info Strip below adoptable listings so pets always shine first */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4">
        {pillars.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className={`glass-tile rounded-[24px] p-3.5 sm:rounded-[28px] sm:p-5 ${
                idx === 2 ? "col-span-2 sm:col-span-1" : ""
              }`}
            >
              <span
                className={`inline-flex size-9 items-center justify-center rounded-xl border ${item.tone}`}
              >
                <Icon className="size-4" />
              </span>
              <h2 className="mt-2.5 font-display text-sm font-bold sm:text-base">{item.title}</h2>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* Dual Community Bridges — 2 columns side-by-side on mobile */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
        <div className="glass-tile rounded-[24px] p-4 sm:rounded-[28px] sm:p-6">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground sm:text-xs">
            {t.adoptUI.dogCommunity}
          </p>
          <h3 className="mt-1 font-display text-sm font-bold sm:text-lg">
            {COMMUNITY_BRIDGES.dogs.name}
          </h3>
          <p className="mt-0.5 text-[11px] text-muted-foreground sm:text-xs">
            {COMMUNITY_BRIDGES.dogs.followers}
          </p>
          <a
            href={COMMUNITY_BRIDGES.dogs.groupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline sm:text-sm dark:text-emerald-400"
          >
            {t.adoptUI.joinGroup} <ArrowUpRight className="size-3.5" />
          </a>
        </div>

        <div className="glass-tile rounded-[24px] p-4 sm:rounded-[28px] sm:p-6">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground sm:text-xs">
            {t.adoptUI.catCommunity}
          </p>
          <h3 className="mt-1 font-display text-sm font-bold sm:text-lg">
            {COMMUNITY_BRIDGES.cats.name}
          </h3>
          <p className="mt-0.5 text-[11px] text-muted-foreground sm:text-xs">
            {COMMUNITY_BRIDGES.cats.followers}
          </p>
          <a
            href={COMMUNITY_BRIDGES.cats.pageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline sm:text-sm dark:text-emerald-400"
          >
            {t.adoptUI.joinGroup} <ArrowUpRight className="size-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
