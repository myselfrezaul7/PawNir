"use client";

import Image from "next/image";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Cat,
  Dog,
  Droplets,
  HeartHandshake,
  Home as HomeIcon,
  MapPin,
  Moon,
  Phone,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Sun,
} from "lucide-react";
import {
  GlassBadge,
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassCard,
  GlassTabs,
} from "@/components/liquid-glass";
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
} from "@/components/liquid-glass/glass-accordion";
import { GlassSearch, type GlassSearchLayer } from "@/components/liquid-glass/glass-search";
import { toast } from "@/components/liquid-glass/glass-toast";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { useLanguage } from "@/contexts/LanguageContext";
import { ANIMALS, COMMUNITY_BRIDGES, HAPPY_TAILS } from "@/data/animals";
import { BLOOD_DONORS } from "@/data/donors";
import { CARE_RESOURCES } from "@/data/resources";
import { VETS, VET_STATS } from "@/data/vets";

type SpeciesFilter = "all" | "dog" | "cat";

type PillarCard = {
  id: string;
  title: Record<SpeciesFilter, string>;
  subtitle: Record<SpeciesFilter, string>;
  meta: Record<SpeciesFilter, string>;
  badge: Record<SpeciesFilter, string>;
  badgeTone: string;
  icon: typeof Stethoscope;
};

const PAWNIR_PILLARS: PillarCard[] = [
  {
    id: "vets",
    title: {
      all: "64-District Vet Directory & Booking",
      dog: "Canine Vet Care & 24/7 Emergency",
      cat: "Feline Vet Care & 24/7 Emergency",
    },
    subtitle: {
      all: `${VET_STATS.totalClinics} unique verified centers merged from Kuttawaala & Catwaala with ${VET_STATS.emergencyCenters} emergency hospitals and DLS 16358.`,
      dog: `Locate 24/7 trauma, rabies vaccination, and spay/neuter centers across ${VET_STATS.districtsCovered} districts plus ${VET_STATS.bookableClinics} bookable clinics.`,
      cat: `Find feline-friendly clinics for Tricat vaccines, spay/neuter, and emergency care across ${VET_STATS.districtsCovered} districts of Bangladesh.`,
    },
    meta: {
      all: `${VET_STATS.totalClinics} clinics · ${VET_STATS.districtsCovered} districts`,
      dog: `${VET_STATS.emergencyCenters} emergency centers · DLS 16358`,
      cat: `${VET_STATS.emergencyCenters} emergency centers · DLS 16358`,
    },
    badge: {
      all: "Merged & Live",
      dog: "Dog Care",
      cat: "Cat Care",
    },
    badgeTone: "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300",
    icon: Stethoscope,
  },
  {
    id: "adopt",
    title: {
      all: "Unified Dog & Cat Adoption Hub",
      dog: "Adopt a Rescued Deshi Dog",
      cat: "Adopt a Rescued Deshi Cat",
    },
    subtitle: {
      all: "One hub uniting Kuttawaala (17K+ group) and Catwaala (450K+ community) with free, screened adoptions and PawNir PDF agreements.",
      dog: `${COMMUNITY_BRIDGES.dogs.followers}. Free adoption agreements and direct rescuer contact for puppies and adult dogs.`,
      cat: `${COMMUNITY_BRIDGES.cats.followers}. Window-netting safety checks, medical records, and direct foster contact.`,
    },
    meta: {
      all: `${ANIMALS.length} seed listings · ${HAPPY_TAILS.length} Happy Tails`,
      dog: `${HAPPY_TAILS.filter((s) => s.species === "dog").length} Dog Happy Tails`,
      cat: `${HAPPY_TAILS.filter((s) => s.species === "cat").length} Cat Happy Tails`,
    },
    badge: {
      all: "Adopt, Don't Shop",
      dog: "17K+ FB Group",
      cat: "450K+ Community",
    },
    badgeTone: "bg-amber-600/15 text-amber-800 dark:text-amber-300",
    icon: HeartHandshake,
  },
  {
    id: "lost-found",
    title: {
      all: "Live Lost, Found & Injured Rescue",
      dog: "Lost & Injured Dog SOS Alerts",
      cat: "Lost & Injured Cat SOS Alerts",
    },
    subtitle: {
      all: "4-step emergency report wizard combined with real-time nearby sightings, area alert subscriptions, and mark-as-reunited workflows.",
      dog: "Pin approximate neighborhood location for missing or injured street dogs to notify local rescuers immediately.",
      cat: "Rapid balcony/street missing-cat alerts with collar photos, sightings timeline, and opted-in area notifications.",
    },
    meta: {
      all: "Phase 4 · Real-time alerts",
      dog: "Area-matched dog alerts",
      cat: "Area-matched cat alerts",
    },
    badge: {
      all: "SOS Ready",
      dog: "Urgent Rescue",
      cat: "Fast Reunite",
    },
    badgeTone: "bg-rose-600/15 text-rose-700 dark:text-rose-300",
    icon: MapPin,
  },
  {
    id: "donors",
    title: {
      all: "Pet Blood Donor Network",
      dog: "Canine Blood Donors (DEA 1.1)",
      cat: "Feline Blood Donors (A / B / AB)",
    },
    subtitle: {
      all: "Privacy-first donor registry covering feline (A / B / AB) and canine (DEA 1.1− / +) compatibility with consent-based requests.",
      dog: "Universal DEA 1.1− and DEA 1.1+ donor matching without ever exposing owner phone numbers publicly.",
      cat: "Verified Type A, B, and AB feline donors ready for urgent transfusions via consent-gated requests.",
    },
    meta: {
      all: `${BLOOD_DONORS.length} verified seed donors`,
      dog: `${BLOOD_DONORS.filter((d) => d.species === "dog").length} dog donors`,
      cat: `${BLOOD_DONORS.filter((d) => d.species === "cat").length} cat donors`,
    },
    badge: {
      all: "Consent-First",
      dog: "DEA 1.1 Ready",
      cat: "A / B / AB",
    },
    badgeTone: "bg-rose-600/15 text-rose-700 dark:text-rose-300",
    icon: Droplets,
  },
  {
    id: "fosters",
    title: {
      all: "Verified Foster & Shelter Network",
      dog: "Dog Recovery & Boarding Fosters",
      cat: "Cat Safe-Room & Kitten Fosters",
    },
    subtitle: {
      all: "Discover trusted home fosters and recovery spaces with isolation capacity tags, Google Maps links, and verified reviews.",
      dog: "Short-term recovery fosters for post-surgery dogs, puppies, and vaccination quarantines.",
      cat: "Indoor, netted, isolation-ready foster spaces for bottle kittens and recovering street cats.",
    },
    meta: {
      all: "Phase 5 · Verified reviews",
      dog: "Map integrated",
      cat: "Indoor-safe tagged",
    },
    badge: {
      all: "Map Integrated",
      dog: "Verified",
      cat: "Verified",
    },
    badgeTone: "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300",
    icon: HomeIcon,
  },
  {
    id: "knowledge",
    title: {
      all: "Care Library, Quiz & Memorial Wall",
      dog: "Dog Care Guides & Rainbow Bridge",
      cat: "Cat Care Guides & Rainbow Bridge",
    },
    subtitle: {
      all: `${CARE_RESOURCES.length} unified guides, Deshi nutrition FAQs, dual-species matchmaker quiz, and the Rainbow Bridge Memorial Sanctuary.`,
      dog: "New Dog Checklist, Desi Dog Diet Guide, Emergency Vet List, and Kuttawaala community tributes.",
      cat: "New Kitten Checklist, Cat Nutrition & Toxicity Guide, window netting tips, and Catwaala tributes.",
    },
    meta: {
      all: `${CARE_RESOURCES.length} guides · EN / বাংলা`,
      dog: `${CARE_RESOURCES.filter((r) => r.species !== "cat").length} dog-relevant guides`,
      cat: `${CARE_RESOURCES.filter((r) => r.species !== "dog").length} cat-relevant guides`,
    },
    badge: {
      all: "Zero Loss",
      dog: "Kuttawaala",
      cat: "Catwaala",
    },
    badgeTone: "bg-stone-500/15 text-stone-700 dark:text-stone-300",
    icon: BookOpen,
  },
];

const FAQ_ITEMS = [
  {
    value: "why-unite",
    question: "Why are Kuttawaala and Catwaala uniting under PawNir?",
    answer:
      "Maintaining three separate platforms splits our vet directory, volunteers, and rescue alerts. Uniting everything under PawNir gives Bangladesh one faster, stronger network for dogs, cats, vets, blood donors, and foster homes—while preserving every guide, story, memorial, and Facebook community.",
  },
  {
    value: "links-preserved",
    question: "Will old kuttawaala.com and catwaala.com links keep working?",
    answer:
      "Yes. During Phase 6, permanent 301 Edge redirects map every route (/find-vet, /adopt, /report, /memorial, /faq, /quiz, /donate, /volunteer, /resources/*) directly to its upgraded PawNir counterpart with zero SEO or bookmark loss.",
  },
  {
    value: "liquid-glass",
    question: "What powers the new mobile-first PawNir v2 UI?",
    answer:
      "PawNir v2 uses Next.js 16, React 19, Tailwind CSS v4, and Liquid Glass UI v4.0 (onemorethink.dev)—a single shared WebGL2 renderer with automatic plain-CSS fallback and a Kuttawaala-inspired floating mobile GlassTabBar.",
  },
  {
    value: "petbhai",
    question: "Where do pet food, collars, and supplies live?",
    answer:
      "PetBhai.com remains PawNir's official e-commerce partner for nutrition, collars, litter, and care essentials delivered across Bangladesh. PawNir transparently links out to PetBhai and never claims to process retail checkout in-app.",
  },
];

const emptySubscribe = () => () => {};

export function FlagshipFoundation({ initialSource }: { initialSource?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const { locale, t, toggleLocale } = useLanguage();
  const [species, setSpecies] = useState<SpeciesFilter>("all");
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  useEffect(() => {
    if (!initialSource) return;
    if (initialSource === "kuttawaala" || initialSource === "catwaala") {
      const label = initialSource === "kuttawaala" ? "Kuttawaala" : "Catwaala";
      toast.info(`Welcome from ${label}`, {
        description: "All vets, rescues, memorials, and guides now live together on PawNir.",
      });
    }
  }, [initialSource]);

  const searchLayers = useMemo<GlassSearchLayer[]>(
    () => [
      {
        value: "vets",
        label: "Vets",
        icon: <Stethoscope className="size-4" />,
        items: VETS.slice(0, 60).map((vet) => ({
          value: vet.id,
          label: vet.name,
          description: `${vet.district} · ${vet.usesHelpline ? "DLS 16358" : vet.phone}`,
          keywords: [vet.district, vet.division, vet.type, ...vet.services],
        })),
      },
      {
        value: "adopt",
        label: "Adopt",
        icon: <HeartHandshake className="size-4" />,
        items: [
          ...ANIMALS.map((a) => ({
            value: a.id,
            label: `${a.name} — ${a.breed}`,
            description: `${a.area} · ${a.age}`,
            keywords: [a.species, a.area, a.breed],
          })),
          ...BLOOD_DONORS.map((d) => ({
            value: d.id,
            label: `${d.petName} (Donor · ${d.bloodType})`,
            description: `${d.area}, ${d.city} · ${d.badge}`,
            keywords: [d.species, d.bloodType, d.city, "blood", "donor"],
          })),
        ],
      },
      {
        value: "guides",
        label: "Guides",
        icon: <BookOpen className="size-4" />,
        items: CARE_RESOURCES.map((g) => ({
          value: g.slug,
          label: g.title,
          description: `${g.category} · ${g.readTime}`,
          keywords: [g.species, g.legacySource, g.summary],
        })),
      },
    ],
    [],
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      {/* Quiet Editorial Header */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="relative size-9 shrink-0 overflow-hidden rounded-xl border border-border bg-surface">
              <Image
                src="/pawnir-logo.png"
                alt="PawNir logo"
                fill
                sizes="36px"
                className="object-contain p-1 dark:hidden"
                priority
              />
              <Image
                src="/pawnir-logo-dark.png"
                alt="PawNir logo"
                fill
                sizes="36px"
                className="hidden object-contain p-1 dark:block"
                priority
              />
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-base font-bold leading-none tracking-tight">
                {t.brand.name}
              </p>
              <p className="mt-0.5 truncate text-[11px] font-medium text-muted-foreground">
                {t.brand.tagline}
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
            <a href="#pillars" className="transition-colors hover:text-foreground">
              {t.nav.platform}
            </a>
            <a href="#consolidation" className="transition-colors hover:text-foreground">
              {t.nav.consolidation}
            </a>
            <a href="#roadmap" className="transition-colors hover:text-foreground">
              {t.nav.roadmap}
            </a>
          </nav>

          <GlassButtonGroup aria-label="Language, theme and helpline" className="shrink-0">
            <GlassButtonGroupItem
              aria-label="Toggle language between English and Bengali"
              onClick={toggleLocale}
              className="min-h-10 px-2.5 text-xs font-semibold sm:min-h-9"
            >
              {locale === "en" ? "BN" : "EN"}
            </GlassButtonGroupItem>
            <GlassButtonGroupItem
              aria-label="Toggle color theme"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="min-h-10 min-w-10 sm:min-h-9 sm:min-w-9"
            >
              {mounted && resolvedTheme === "dark" ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )}
            </GlassButtonGroupItem>
            <GlassButtonGroupItem
              aria-label="Copy DLS national veterinary helpline 16358"
              onClick={() => {
                if (typeof navigator !== "undefined" && navigator.clipboard) {
                  void navigator.clipboard.writeText("16358");
                }
                toast.success(t.brand.helplineCopied, {
                  description: t.brand.helplineDesc,
                });
              }}
              className="min-h-10 min-w-10 sm:min-h-9 sm:px-3"
            >
              <Phone className="size-4" />
              <span className="hidden sm:inline">16358</span>
            </GlassButtonGroupItem>
          </GlassButtonGroup>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-7 sm:px-8 sm:pt-14 md:pb-20">
        {/* Hero Stage — strictly zero overflow on 360px+ */}
        <section className="grid w-full items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <GlassBadge className="bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">
                {t.hero.badge}
              </GlassBadge>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Sparkles className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                {t.hero.eyebrow}
              </span>
            </div>

            <h1 className="break-words font-display text-[2rem] font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              {t.hero.titlePrefix}{" "}
              <span className="text-emerald-700 dark:text-emerald-400">{t.hero.titleAccent}</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:mt-5 sm:text-lg">
              {t.hero.subtitle}
            </p>

            {/* Multi-layer Liquid Glass Search wired to real Phase 1 data */}
            <div className="mt-6 w-full max-w-xl">
              <GlassSearch
                label={t.hero.searchLabel}
                placeholder={t.hero.searchPlaceholder}
                layers={searchLayers}
                className="w-full"
                onAction={(item, layer) => {
                  toast.info(`${layer.label}: ${item.label}`, {
                    description: item.description,
                  });
                }}
              />
              <p className="mt-2 text-xs text-muted-foreground">{t.hero.searchHint}</p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <GlassButton
                material="tinted"
                className="min-h-11 w-full justify-center bg-emerald-700 text-white hover:bg-emerald-800 sm:w-auto dark:bg-emerald-600"
                asChild
              >
                <a href="#pillars">
                  {t.hero.ctaPrimary}
                  <ArrowUpRight className="size-4" />
                </a>
              </GlassButton>
              <GlassButton asChild className="min-h-11 w-full justify-center sm:w-auto">
                <a href="#consolidation">{t.hero.ctaSecondary}</a>
              </GlassButton>
            </div>
          </div>

          {/* Hero Artwork Card */}
          <div className="min-w-0 lg:col-span-5">
            <div className="relative overflow-hidden rounded-[1.75rem] border border-border bg-muted p-3 shadow-sm sm:rounded-[2rem] sm:p-4">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-surface">
                <Image
                  src="/hero-baby-stray-sleeping-vector.png"
                  alt="Rescued newborn Bangladeshi Deshi puppy and kitten sleeping safely together"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 460px"
                  className="object-contain p-3 sm:p-4"
                />
              </div>
              <GlassCard className="mt-3 flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3 sm:mt-4 sm:px-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{t.hero.cardTitle}</p>
                  <p className="truncate text-xs text-muted-foreground">{t.hero.cardSub}</p>
                </div>
                <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-600/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <ShieldCheck className="size-3.5" />
                  {t.hero.verified}
                </span>
              </GlassCard>
            </div>
          </div>
        </section>

        {/* Species Tabs & Core Pillars — dynamically updates on tab switch */}
        <section id="pillars" className="mt-14 sm:mt-20">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {t.pillars.eyebrow}
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                {t.pillars.title}
              </h2>
            </div>

            <div className="max-w-full overflow-x-auto">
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

          <div className="mt-6 grid w-full gap-4 sm:mt-8 sm:grid-cols-2 lg:grid-cols-3">
            {PAWNIR_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <GlassCard
                  key={pillar.id}
                  className="flex h-full min-w-0 flex-col justify-between rounded-2xl border border-border/70 p-4 sm:p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                        <Icon className="size-5" />
                      </span>
                      <span
                        className={`truncate rounded-full px-2.5 py-1 text-[11px] font-semibold ${pillar.badgeTone}`}
                      >
                        {pillar.badge[species]}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold leading-snug">
                      {pillar.title[species]}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {pillar.subtitle[species]}
                    </p>
                  </div>
                  <p className="mt-4 border-t border-border/60 pt-3 text-xs font-medium text-muted-foreground">
                    {pillar.meta[species]}
                  </p>
                </GlassCard>
              );
            })}
          </div>
        </section>

        {/* Consolidation Status & PetBhai Partner */}
        <section id="roadmap" className="mt-14 grid w-full gap-5 sm:mt-20 lg:grid-cols-12">
          <div className="min-w-0 rounded-3xl border border-border bg-surface p-5 sm:p-8 lg:col-span-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Build Roadmap (PLAN.md)
            </p>
            <h2 className="mt-1.5 font-display text-xl font-bold tracking-tight sm:text-2xl">
              Phased migration from three repos to one flagship
            </h2>
            <div className="mt-5 grid gap-3 sm:mt-6 sm:grid-cols-2">
              {[
                ["Phase 0", "Foundation & Agent OS", "Done", true],
                ["Phase 1", "145 Vets, Data, i18n & Rules", "Done", true],
                ["Phase 2", "Hero, Stories & Mobile Nav", "Next", false],
                ["Phase 3", "Vet Finder & Slot Booking", "Queued", false],
                ["Phase 4", "Adopt Hub & Lost/Found SOS", "Queued", false],
                ["Phase 5–6", "Donors, Admin & 301 Sunset", "Queued", false],
              ].map(([phase, label, status, done]) => (
                <div
                  key={phase as string}
                  className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {phase}
                    </p>
                    <p className="truncate text-sm font-medium">{label}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      done
                        ? "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex min-w-0 flex-col justify-between rounded-3xl border border-border bg-surface p-5 sm:p-8 lg:col-span-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Official Partner
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight">PetBhai.com</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Trusted pet food, collars, litter, and essentials delivered across Bangladesh.
                PawNir transparently links out to PetBhai and never claims in-app checkout.
              </p>
            </div>
            <div className="mt-6">
              <GlassButton asChild className="min-h-11 w-full justify-center">
                <a href="https://www.petbhai.com" target="_blank" rel="noopener noreferrer">
                  Visit PetBhai Store
                  <ArrowUpRight className="size-4" />
                </a>
              </GlassButton>
            </div>
          </div>
        </section>

        {/* Consolidation FAQ */}
        <section id="consolidation" className="mt-14 sm:mt-20">
          <div className="mb-5 sm:mb-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {t.faq.eyebrow}
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {t.faq.title}
            </h2>
          </div>

          <GlassAccordion variant="tiles" defaultValue={["why-unite"]}>
            {FAQ_ITEMS.map((item) => (
              <GlassAccordionItem key={item.value} value={item.value}>
                <GlassAccordionTrigger>{item.question}</GlassAccordionTrigger>
                <GlassAccordionContent>{item.answer}</GlassAccordionContent>
              </GlassAccordionItem>
            ))}
          </GlassAccordion>
        </section>
      </main>

      <footer className="border-t border-border/80 bg-surface pb-24 md:pb-0">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-8">
          <p>{t.footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://www.kuttawaala.com"
              target="_blank"
              rel="noopener noreferrer"
              className="py-1.5 hover:text-foreground"
            >
              Kuttawaala (Dogs)
            </a>
            <a
              href="https://www.catwaala.com"
              target="_blank"
              rel="noopener noreferrer"
              className="py-1.5 hover:text-foreground"
            >
              Catwaala (Cats)
            </a>
            <a
              href="https://www.petbhai.com"
              target="_blank"
              rel="noopener noreferrer"
              className="py-1.5 hover:text-foreground"
            >
              PetBhai Shop
            </a>
          </div>
        </div>
      </footer>

      {/* Kuttawaala-style floating bottom glass navbar on mobile */}
      <MobileBottomNav />
    </div>
  );
}
