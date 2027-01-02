"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bird,
  BookOpen,
  Cat,
  CheckCircle2,
  Dog,
  Droplets,
  Heart,
  HeartHandshake,
  Home as HomeIcon,
  MapPin,
  Phone,
  Rabbit,
  Stethoscope,
} from "lucide-react";
import { GlassActionButton, GlassButton, GlassCard, GlassTabs } from "@/components/liquid-glass";
import {
  GlassCarousel,
  GlassCarouselControls,
  GlassCarouselItem,
  GlassCarouselSlides,
} from "@/components/liquid-glass/glass-carousel";
import { toast } from "@/components/liquid-glass/glass-toast";
import { EmergencyFAB } from "@/components/layout/EmergencyFAB";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { InstantSearch } from "@/components/home/InstantSearch";
import { NearViewport } from "@/components/shared/NearViewport";
import { useLanguage } from "@/contexts/LanguageContext";
import type { AnimalProfile, AnimalSpecies, HappyTailStory } from "@/data/animals";
import { useMediaQuery } from "@/hooks/useMediaQuery";

type SpeciesFilter = "all" | "dog" | "cat";

export interface HomePageStats {
  totalClinics: number;
  emergencyCenters: number;
  bookableClinics: number;
  districtsCovered: number;
  fosterTotal: number;
  sheltersCount: number;
  animalsTotal: number;
  dogCount: number;
  catCount: number;
  bloodDonorsCount: number;
  careResourcesCount: number;
}

export interface FlagshipFoundationProps {
  stats: HomePageStats;
  featuredRescues: {
    all: AnimalProfile[];
    dog: AnimalProfile[];
    cat: AnimalProfile[];
  };
  happyTails: HappyTailStory[];
}

function SpeciesIcon({ species, className }: { species: AnimalSpecies; className?: string }) {
  if (species === "dog") return <Dog className={className} />;
  if (species === "cat") return <Cat className={className} />;
  if (species === "rabbit") return <Rabbit className={className} />;
  return <Bird className={className} />;
}

export function FlagshipFoundation({
  stats,
  featuredRescues: rescuesBySpecies,
  happyTails,
}: FlagshipFoundationProps) {
  const router = useRouter();
  const { t, locale } = useLanguage();
  const isLargeDesktop = useMediaQuery("(min-width: 1024px)", false);
  const [species, setSpecies] = useState<SpeciesFilter>("all");

  useEffect(() => {
    const source = new URLSearchParams(window.location.search).get("from");
    if (source === "kuttawaala" || source === "catwaala") {
      const label = source === "kuttawaala" ? "Kuttawaala" : "Catwaala";
      toast.info(`Welcome from ${label}`, {
        description: "Everything you need for dogs and cats now lives together on PawNir.",
      });
    }
  }, []);

  const bentoCards = useMemo(() => {
    const b = t.homePage.bento;
    const isBn = locale === "bn";
    const formatCount = (n: number, suffix: string) =>
      isBn ? `${n}${suffix}` : `${n} ${suffix}`;

    return [
      {
        id: "vets",
        href: "/vets",
        icon: Stethoscope,
        title: b.vetsTitle[species],
        description: b.vetsDesc[species],
        meta:
          species === "all"
            ? formatCount(stats.emergencyCenters, b.vetsMeta.all)
            : formatCount(stats.bookableClinics, b.vetsMeta[species]),
        tone: "bg-emerald-600/10 text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-300",
      },
      {
        id: "adopt",
        href: "/adopt",
        icon: HeartHandshake,
        title: b.adoptTitle[species],
        description: b.adoptDesc[species],
        meta:
          species === "all"
            ? formatCount(stats.animalsTotal, b.adoptMeta.all)
            : species === "dog"
              ? formatCount(stats.dogCount, b.adoptMeta.dog)
              : formatCount(stats.catCount, b.adoptMeta.cat),
        tone: "bg-foreground/6 text-foreground/85",
      },
      {
        id: "fosters",
        href: "/fosters",
        icon: HomeIcon,
        title: b.fostersTitle[species],
        description: b.fostersDesc[species],
        meta:
          species === "all"
            ? formatCount(stats.sheltersCount, b.fostersMeta.all)
            : b.fostersMeta[species],
        tone: "bg-foreground/6 text-foreground/85",
      },
      {
        id: "sos",
        href: "/report",
        icon: MapPin,
        title: b.sosTitle[species],
        description: b.sosDesc[species],
        meta: b.sosMeta[species],
        tone: "bg-rose-600/10 text-rose-700 dark:bg-rose-400/12 dark:text-rose-300",
      },
      {
        id: "donors",
        href: "/donors",
        icon: Droplets,
        title: b.donorsTitle[species],
        description: b.donorsDesc[species],
        meta:
          species === "all"
            ? formatCount(stats.bloodDonorsCount, b.donorsMeta.all)
            : b.donorsMeta[species],
        tone: "bg-foreground/6 text-foreground/85",
      },
      {
        id: "resources",
        href: "/resources",
        icon: BookOpen,
        title: b.resourcesTitle[species],
        description: b.resourcesDesc[species],
        meta:
          species === "all"
            ? formatCount(stats.careResourcesCount, b.resourcesMeta.all)
            : b.resourcesMeta[species],
        tone: "bg-foreground/6 text-foreground/85",
      },
    ];
  }, [locale, species, stats, t.homePage.bento]);

  const featuredRescues = rescuesBySpecies[species];

  const featuredStories = useMemo(() => {
    return species === "all" ? happyTails : happyTails.filter((s) => s.species === species);
  }, [happyTails, species]);

  return (
    <div className="min-h-dvh overflow-x-clip bg-background text-foreground">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-8 sm:pt-10 md:pb-20">
        {/* Band 1: Subtle Editorial Monochrome Photo Hero + Live Search + Hairline Proof Strip */}
        <section className="reveal-up pt-2 sm:pt-0">
          {/* Mobile Full-Bleed Atmospheric Monochrome Header Photo */}
          <div className="relative -mx-4 mb-5 aspect-[16/10] overflow-hidden bg-muted lg:hidden">
            <Image
              src="/hero-pawnir-editorial.webp"
              alt="A cat and dog resting calmly together by a sunlit window"
              fill
              priority
              sizes="100vw"
              className="object-cover object-center grayscale contrast-[1.03] brightness-[1.02] dark:brightness-[0.8] dark:contrast-[1.08]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent"
            />
            <p className="absolute bottom-3 left-4 rounded-full border border-white/50 bg-white/82 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-900 shadow-xs backdrop-blur-md dark:border-white/15 dark:bg-zinc-900/78 dark:text-white">
              {t.homePage.photoCaption}
            </p>
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Editorial Copy + InstantSearch + Focused CTAs */}
            <div className="min-w-0 lg:col-span-7">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground sm:text-xs">
                {t.homePage.editorialEyebrow}
              </p>

              <h1 className="mt-3 break-words font-display text-[2rem] font-bold leading-[1.08] tracking-[-0.025em] text-foreground sm:mt-4 sm:text-5xl lg:text-[3.45rem]">
                {t.homePage.editorialHeroTitle}
              </h1>

              <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:mt-4 sm:text-base">
                {t.homePage.editorialHeroSub}
              </p>

              <div className="mt-5 w-full max-w-lg sm:mt-6">
                <InstantSearch
                  label={t.hero.searchLabel}
                  placeholder={t.hero.searchPlaceholder}
                  className="w-full"
                />
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3 sm:mt-6">
                <GlassActionButton
                  size="lg"
                  material="tinted"
                  pendingLabel={t.homePage.adoptBtn}
                  successLabel={t.homePage.adoptBtn}
                  resetAfter={1500}
                  onAction={() => {
                    router.push("/adopt");
                  }}
                  className="bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
                >
                  {t.homePage.adoptBtn}
                </GlassActionButton>

                <GlassButton asChild size="lg" className="px-5">
                  <Link href="/vets">
                    <Stethoscope className="size-4 text-emerald-700 dark:text-emerald-400" />
                    {t.homePage.findVetBtn}
                  </Link>
                </GlassButton>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground sm:text-sm">
                <span>{t.homePage.emergencyInlineLabel}</span>
                <Link
                  href="/report"
                  className="inline-flex min-h-9 items-center gap-1 font-medium text-rose-700 underline-offset-4 hover:underline dark:text-rose-400"
                >
                  {t.homePage.reportNow}
                  <ArrowRight className="size-3.5" />
                </Link>
                <span aria-hidden="true" className="text-border">
                  ·
                </span>
                <a
                  href="tel:16358"
                  className="inline-flex min-h-9 items-center gap-1 font-medium text-foreground underline-offset-4 hover:underline"
                >
                  <Phone className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                  {t.homePage.callDlsInline}
                </a>
              </div>
            </div>

            {/* Desktop Subtle Framed Monochrome Film Photograph */}
            <figure className="relative hidden lg:col-span-5 lg:block">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-muted ring-1 ring-border/70">
                <Image
                  src="/hero-pawnir-editorial.webp"
                  alt="A cat and dog resting calmly together by a sunlit window"
                  fill
                  priority
                  sizes="460px"
                  className="object-cover object-center grayscale contrast-[1.03] brightness-[1.02] transition-transform duration-700 ease-out hover:scale-[1.02] dark:brightness-[0.8] dark:contrast-[1.08]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/28 via-transparent to-transparent"
                />
                <figcaption className="absolute bottom-3.5 left-4">
                  {isLargeDesktop ? (
                    <GlassCard
                      surface="hybrid"
                      tintAmount="default"
                      className="rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em]"
                    >
                      {t.homePage.photoCaption}
                    </GlassCard>
                  ) : (
                    <span className="inline-flex rounded-full border border-white/50 bg-white/82 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-900 shadow-xs">
                      {t.homePage.photoCaption}
                    </span>
                  )}
                </figcaption>
              </div>
            </figure>
          </div>

          {/* Single Calm Hairline Proof Strip */}
          <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-border/70 py-5 sm:mt-12 sm:grid-cols-4 sm:gap-y-0">
            <div>
              <dd className="font-display text-2xl font-bold tabular-nums tracking-tight sm:text-[1.75rem]">
                {stats.totalClinics}
              </dd>
              <dt className="mt-0.5 text-xs text-muted-foreground">{t.homePage.statVets}</dt>
            </div>
            <div>
              <dd className="font-display text-2xl font-bold tabular-nums tracking-tight sm:text-[1.75rem]">
                {stats.fosterTotal}
              </dd>
              <dt className="mt-0.5 text-xs text-muted-foreground">{t.homePage.statShelters}</dt>
            </div>
            <div>
              <dd className="font-display text-2xl font-bold tabular-nums tracking-tight sm:text-[1.75rem]">
                {stats.districtsCovered}
              </dd>
              <dt className="mt-0.5 text-xs text-muted-foreground">{t.homePage.statDistricts}</dt>
            </div>
            <div>
              <dd className="font-display text-2xl font-bold tabular-nums tracking-tight sm:text-[1.75rem]">
                547K+
              </dd>
              <dt className="mt-0.5 text-xs text-muted-foreground">{t.homePage.statCommunity}</dt>
            </div>
          </dl>
        </section>

        {/* Band 2: Unified Platform Bento — 2-col Mobile / 3-col Desktop, 100% EN/BN */}
        <section id="platform" className="cv-band mt-14 sm:mt-20">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground sm:text-xs">
                {t.homePage.networkEyebrow}
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                {t.homePage.networkTitle}
              </h2>
            </div>

            <div className="max-w-full">
              <GlassTabs<SpeciesFilter>
                aria-label="Filter platform by species"
                value={species}
                onValueChange={setSpecies}
                options={[
                  { value: "all", label: t.pillars.tabAll },
                  { value: "dog", label: t.pillars.tabDogs, icon: <Dog className="size-3.5" /> },
                  { value: "cat", label: t.pillars.tabCats, icon: <Cat className="size-3.5" /> },
                ]}
              />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 lg:grid-cols-3">
            {bentoCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.id}
                  href={card.href}
                  className="glass-tile gpu-card group flex min-w-0 flex-col justify-between rounded-[24px] p-4 sm:rounded-[28px] sm:p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl sm:size-10 ${card.tone}`}
                      >
                        <Icon className="size-4 sm:size-5" />
                      </span>
                      <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
                    </div>
                    <h3 className="mt-3.5 font-display text-sm font-bold leading-snug tracking-tight sm:mt-4 sm:text-lg">
                      {card.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground sm:mt-1.5 sm:text-sm">
                      {card.description}
                    </p>
                  </div>
                  <p className="mt-3.5 border-t border-border/60 pt-2.5 text-[10px] font-medium text-foreground/75 sm:mt-4 sm:pt-3 sm:text-xs">
                    {card.meta}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Band 3: Adoptable Rescues, Verbatim GlassCarousel Happy Tails & Subtle Partner Strip */}
        <section className="cv-band mt-14 space-y-12 sm:mt-20 sm:space-y-14">
          {/* Featured Rescues */}
          <div>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground sm:text-xs">
                  {t.homePage.featuredEyebrow}
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  {t.homePage.featuredTitle} {t.homePage.featuredAccent}
                </h2>
              </div>
              <Link
                href="/adopt"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-foreground underline-offset-4 hover:underline"
              >
                {t.homePage.adoptionHub} <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-7 sm:gap-4 lg:grid-cols-4">
              {featuredRescues.map((pet) => (
                <Link
                  key={pet.id}
                  href={`/adopt/${pet.id}`}
                  className="glass-tile gpu-card group flex min-w-0 flex-col justify-between rounded-[24px] p-3.5 sm:rounded-[28px] sm:p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium capitalize text-foreground/85">
                        <SpeciesIcon species={pet.species} className="size-3" />
                        {pet.species}
                      </span>
                      <span className="truncate text-[10px] text-muted-foreground">{pet.area}</span>
                    </div>
                    <h3 className="mt-3 font-display text-base font-bold group-hover:underline sm:text-lg">
                      {pet.name}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground sm:text-xs">
                      {pet.breed} · {pet.age}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-2 border-t border-border/60 pt-2.5 text-[10px] text-muted-foreground sm:text-xs">
                    {pet.vaccinated && (
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="size-3 text-emerald-700 dark:text-emerald-400" />
                        Vax
                      </span>
                    )}
                    <span className="ml-auto font-medium text-foreground">
                      {t.homePage.viewArrow}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Swipeable Happy Tails powered verbatim by Liquid Glass v4.0.7 GlassCarousel */}
          <div id="stories" className="overflow-x-clip">
            <div className="mb-5 flex flex-col gap-1 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                {t.homePage.happyTailsTitle}
              </h2>
              <p className="text-xs text-muted-foreground sm:text-sm">
                {t.homePage.happyTailsSub}
              </p>
            </div>

            <NearViewport minHeight={276}>
              <GlassCarousel
                key={species}
                aria-label={t.homePage.happyTailsTitle}
                slideSize="min(84cqw, 348px)"
                loop
              >
                <GlassCarouselSlides className="py-1" contentClassName="gap-4">
                  {featuredStories.map((story) => (
                    <GlassCarouselItem key={story.id}>
                      <blockquote className="glass-tile flex h-full min-h-[208px] flex-col justify-between rounded-[24px] p-5 sm:rounded-[28px] sm:p-6">
                        <div>
                          <div className="mb-3 flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-semibold capitalize text-foreground/85">
                              <SpeciesIcon species={story.species} className="size-3" />
                              {story.species}
                            </span>
                            {story.area && (
                              <span className="truncate text-[10px] text-muted-foreground">
                                {story.area}
                              </span>
                            )}
                          </div>
                          <p className="text-sm leading-relaxed text-foreground/90">
                            &ldquo;{story.quote}&rdquo;
                          </p>
                        </div>
                        <footer className="mt-4 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                          <span className="font-semibold text-foreground">{story.adopter}</span> ·{" "}
                          {t.stories.adopterPrefix} {story.petName}
                        </footer>
                      </blockquote>
                    </GlassCarouselItem>
                  ))}
                </GlassCarouselSlides>
                <GlassCarouselControls className="mt-4" />
              </GlassCarousel>
            </NearViewport>
          </div>

          {/* Slim Editorial External Partner Bar (PetBhai.com) */}
          <div className="glass-tile flex flex-col gap-4 rounded-[24px] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:rounded-[28px] sm:px-6 sm:py-5">
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground sm:text-xs">
                {t.homePage.partnerBadge}
              </p>
              <p className="mt-1 text-sm text-foreground/85">
                <strong className="font-display font-bold text-foreground">PetBhai.com</strong> —{" "}
                {t.homePage.partnerDesc}
              </p>
            </div>
            <a
              href="https://www.petbhai.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <span>{t.homePage.explorePetbhai}</span>
              <ArrowUpRight className="size-4" />
            </a>
          </div>
        </section>

        {/* Band 4: Single Calm Closing Invitation */}
        <section className="cv-band mt-14 border-t border-border/70 pt-10 text-center sm:mt-20 sm:pt-14">
          <div className="mx-auto max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-4xl">
              {t.homePage.readyTitle}
            </h2>
            <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t.homePage.readySub}
            </p>

            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/volunteer"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 text-sm font-semibold text-background transition-opacity hover:opacity-90 sm:w-auto"
              >
                <HeartHandshake className="size-4" />
                <span>{t.homePage.becomeVolunteer}</span>
              </Link>
              <Link
                href="/donate"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-surface px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted sm:w-auto"
              >
                <Heart className="size-4" />
                <span>{t.footerUI.supportPaws}</span>
              </Link>
              <Link
                href="/faq"
                className="inline-flex min-h-11 items-center gap-1 px-3 text-sm font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
              >
                {t.homePage.viewAllStories} <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <MobileBottomNav />
      <EmergencyFAB />
    </div>
  );
}
