"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Cat,
  CheckCircle2,
  Dog,
  Droplets,
  ExternalLink,
  Heart,
  HeartHandshake,
  Home as HomeIcon,
  MapPin,
  Quote,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Stethoscope,
  Users,
} from "lucide-react";
import { GlassButton, GlassCounter, GlassTabs } from "@/components/liquid-glass";
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
} from "@/components/liquid-glass/glass-accordion";
import { GlassSearch, type GlassSearchLayer } from "@/components/liquid-glass/glass-search";
import { toast } from "@/components/liquid-glass/glass-toast";
import { EmergencyFAB } from "@/components/layout/EmergencyFAB";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BeforeAfterSlider } from "@/components/home/BeforeAfterSlider";
import { useLanguage } from "@/contexts/LanguageContext";
import { ANIMALS, COMMUNITY_BRIDGES, HAPPY_TAILS } from "@/data/animals";
import { BLOOD_DONORS } from "@/data/donors";
import { FOSTERS, FOSTER_STATS } from "@/data/fosters";
import { CARE_RESOURCES } from "@/data/resources";
import { VETS, VET_STATS } from "@/data/vets";

type SpeciesFilter = "all" | "dog" | "cat";

type BentoCard = {
  id: string;
  href: string;
  icon: typeof Stethoscope;
  title: Record<SpeciesFilter, string>;
  description: Record<SpeciesFilter, string>;
  meta: Record<SpeciesFilter, string>;
  tone: string;
};

const CORE_CARDS: BentoCard[] = [
  {
    id: "vets",
    href: "/vets",
    icon: Stethoscope,
    title: {
      all: "Verified Vets",
      dog: "Canine Vets",
      cat: "Feline Vets",
    },
    description: {
      all: `${VET_STATS.totalClinics} clinics across ${VET_STATS.districtsCovered} districts with map & DLS 16358.`,
      dog: `Trauma, rabies & spay/neuter hospitals across Bangladesh.`,
      cat: `Feline-friendly clinics for Tricat vaccines & 24/7 emergencies.`,
    },
    meta: {
      all: `${VET_STATS.emergencyCenters} emergency 24/7`,
      dog: `${VET_STATS.bookableClinics} bookable partners`,
      cat: `${VET_STATS.bookableClinics} bookable partners`,
    },
    tone: "bg-emerald-600/12 text-emerald-700 dark:text-emerald-300",
  },
  {
    id: "adopt",
    href: "/adopt",
    icon: HeartHandshake,
    title: {
      all: "Free Adoption",
      dog: "Adopt a Dog",
      cat: "Adopt a Cat",
    },
    description: {
      all: "Zero-fee screened rescues uniting 17K+ dog & 450K+ cat groups.",
      dog: `${COMMUNITY_BRIDGES.dogs.followers}. Direct rescuer contact.`,
      cat: `${COMMUNITY_BRIDGES.cats.followers}. Window-netting checks.`,
    },
    meta: {
      all: `${ANIMALS.length} open rescues`,
      dog: `${ANIMALS.filter((a) => a.species === "dog").length} dogs listed`,
      cat: `${ANIMALS.filter((a) => a.species === "cat").length} cats listed`,
    },
    tone: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  },
  {
    id: "fosters",
    href: "/fosters",
    icon: HomeIcon,
    title: {
      all: "Fosters & Shelters",
      dog: "Dog Shelters",
      cat: "Cat Fosters",
    },
    description: {
      all: `${FOSTER_STATS.total} Google Maps shelters & boarding homes in ${FOSTER_STATS.divisionsCovered} divisions.`,
      dog: "Rescue shelters & temporary boarding across Bangladesh.",
      cat: "Cage-free home fosters, cat hostels & recovery rooms.",
    },
    meta: {
      all: `${FOSTER_STATS.sheltersCount} rescue shelters`,
      dog: "Map & directions",
      cat: "Map & directions",
    },
    tone: "bg-sky-600/12 text-sky-700 dark:text-sky-300",
  },
  {
    id: "sos",
    href: "/report",
    icon: MapPin,
    title: {
      all: "Report SOS",
      dog: "Dog SOS Alert",
      cat: "Cat SOS Alert",
    },
    description: {
      all: "4-step emergency report with map pin & 5 MB photo upload.",
      dog: "Alert local rescuers about injured or missing street dogs.",
      cat: "Report balcony falls, lost cats, or urgent street rescues.",
    },
    meta: {
      all: "Live community feed",
      dog: "Instant local alert",
      cat: "Instant local alert",
    },
    tone: "bg-rose-600/12 text-rose-700 dark:text-rose-300",
  },
  {
    id: "donors",
    href: "/donors",
    icon: Droplets,
    title: {
      all: "Blood Donors",
      dog: "DEA 1.1 Donors",
      cat: "A / B / AB Donors",
    },
    description: {
      all: "Privacy-first blood compatibility matching with zero raw phones.",
      dog: "Find DEA 1.1- universal & DEA 1.1+ compatible canine donors.",
      cat: "Feline Type A, B & AB donor matching across Bangladesh.",
    },
    meta: {
      all: `${BLOOD_DONORS.length} donor pets`,
      dog: "Consent-mediated",
      cat: "Consent-mediated",
    },
    tone: "bg-rose-500/12 text-rose-700 dark:text-rose-300",
  },
  {
    id: "resources",
    href: "/resources",
    icon: BookOpen,
    title: {
      all: "Care Library",
      dog: "Dog Care Guides",
      cat: "Cat Care Guides",
    },
    description: {
      all: "Checklists, safe diets, toxicity guides & emergency directories.",
      dog: "New Dog Checklist & Deshi Dog Diet Guide for Bangladesh.",
      cat: "New Kitten Checklist & Cat Nutrition / Toxicity Guide.",
    },
    meta: {
      all: `${CARE_RESOURCES.length} verified guides`,
      dog: "Free to read",
      cat: "Free to read",
    },
    tone: "bg-stone-500/12 text-stone-700 dark:text-stone-300",
  },
];

const HOME_FAQ = [
  {
    value: "united",
    question: "Why did Kuttawaala and Catwaala unite under PawNir?",
    answer:
      "Combining both communities gives Bangladesh one faster, stronger network for street dogs and cats—bringing verified vets, shelters, free adoptions, rescue alerts, and care guides together without splitting volunteers.",
  },
  {
    value: "links",
    question: "Do old Kuttawaala and Catwaala links still work?",
    answer:
      "Yes. Legacy routes redirect permanently to their new homes on pawnir.com (/dogs, /cats, /vets, and /guides) so bookmarks and search results stay intact.",
  },
  {
    value: "petbhai",
    question: "Where can I buy pet food, litter, and essentials?",
    answer:
      "PetBhai.com is our official external e-commerce partner for trusted nutrition and accessories delivered across Bangladesh. PawNir links transparently to PetBhai and never processes retail checkout in-app.",
  },
];

export function FlagshipFoundation({ initialSource }: { initialSource?: string }) {
  const router = useRouter();
  const { t } = useLanguage();
  const [species, setSpecies] = useState<SpeciesFilter>("all");

  useEffect(() => {
    if (!initialSource) return;
    if (initialSource === "kuttawaala" || initialSource === "catwaala") {
      const label = initialSource === "kuttawaala" ? "Kuttawaala" : "Catwaala";
      toast.info(`Welcome from ${label}`, {
        description: "Everything you need for dogs and cats now lives together on PawNir.",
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
          value: vet.name,
          label: vet.name,
          description: `${vet.district} · ${vet.usesHelpline ? "DLS 16358" : vet.phone}`,
          keywords: [vet.district, vet.division, vet.type, ...vet.services],
        })),
      },
      {
        value: "fosters",
        label: "Shelters",
        icon: <HomeIcon className="size-4" />,
        items: FOSTERS.map((f) => ({
          value: f.id,
          label: f.name,
          description: `${f.area}, ${f.city} · ${f.category}`,
          keywords: [f.division, f.city, f.area, f.category, ...f.tags],
        })),
      },
      {
        value: "adopt",
        label: "Adopt",
        icon: <HeartHandshake className="size-4" />,
        items: [
          ...ANIMALS.map((a) => ({
            value: `adopt:${a.id}`,
            label: `${a.name} — ${a.breed}`,
            description: `${a.area} · ${a.age}`,
            keywords: [a.species, a.area, a.breed],
          })),
          ...BLOOD_DONORS.map((d) => ({
            value: `donor:${d.id}`,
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

  const handleSearchAction = (
    item: { value: string; label: string },
    layer: { value: string },
  ) => {
    if (layer.value === "vets") {
      router.push(`/vets?q=${encodeURIComponent(item.value)}`);
      return;
    }
    if (layer.value === "fosters") {
      router.push("/fosters");
      return;
    }
    if (layer.value === "adopt") {
      if (item.value.startsWith("adopt:")) {
        router.push(`/adopt/${item.value.replace("adopt:", "")}`);
      } else {
        router.push("/donors");
      }
      return;
    }
    if (layer.value === "guides") {
      router.push(`/resources/${item.value}`);
    }
  };

  const featuredRescues = useMemo(() => {
    const pool = species === "all" ? ANIMALS : ANIMALS.filter((a) => a.species === species);
    return pool.slice(0, 4);
  }, [species]);

  const featuredStories = useMemo(() => {
    const pool =
      species === "all"
        ? HAPPY_TAILS.slice(0, 4)
        : HAPPY_TAILS.filter((s) => s.species === species).slice(0, 4);
    return pool;
  }, [species]);

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl px-3.5 pb-28 pt-5 sm:px-8 sm:pt-10 md:pb-20">
        {/* Band 1: Kuttawaala Split Hero + Liquid Glass */}
        <section className="reveal-up grid w-full items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 text-center lg:col-span-7 lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 text-[11px] font-semibold text-amber-900 sm:text-xs dark:text-amber-300">
              <span className="size-2 rounded-full bg-amber-500 animate-pulse" />
              Bangladesh&apos;s unified dog &amp; cat welfare platform
            </div>

            <h1 className="mt-4 break-words font-display text-[2.15rem] font-bold leading-[1.07] tracking-tight sm:mt-5 sm:text-5xl lg:text-[3.55rem]">
              Every Street Dog &amp; Cat Deserves a{" "}
              <span className="bg-gradient-to-r from-emerald-600 to-amber-500 bg-clip-text text-transparent">
                Loving Home
              </span>
            </h1>

            <p className="mx-auto mt-3.5 max-w-lg text-sm leading-relaxed text-muted-foreground sm:mt-4 sm:text-base lg:mx-0">
              Bangladesh&apos;s open community platform uniting Kuttawaala &amp; Catwaala — verified
              vets, shelters, free adoptions, and rescue alerts in one fast home.
            </p>

            <div className="mx-auto mt-5 w-full max-w-lg sm:mt-6 lg:mx-0">
              <GlassSearch
                label={t.hero.searchLabel}
                placeholder={t.hero.searchPlaceholder}
                layers={searchLayers}
                className="w-full"
                onAction={handleSearchAction}
              />
            </div>

            {/* Kuttawaala Circular-Icon Pill CTAs */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:mt-6 sm:gap-3 lg:justify-start">
              <Link
                href="/adopt"
                className="group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-emerald-700 pl-3 pr-3 text-sm font-bold text-white shadow-lg shadow-emerald-700/20 transition-[transform,background-color] duration-200 hover:bg-emerald-800 active:scale-[0.98] dark:bg-emerald-600"
              >
                <span className="flex size-7 items-center justify-center rounded-full bg-white/20">
                  <Heart className="size-3.5 fill-current" />
                </span>
                <span>Adopt a Pet</span>
                <span className="flex size-7 items-center justify-center rounded-full bg-black/15 transition-transform duration-200 group-hover:translate-x-0.5">
                  <ArrowRight className="size-3.5" />
                </span>
              </Link>

              <GlassButton asChild className="min-h-12 px-5">
                <Link href="/vets">
                  <Stethoscope className="size-4 text-emerald-600 dark:text-emerald-400" />
                  Find a Vet
                </Link>
              </GlassButton>

              <Link
                href="/report"
                className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/10 px-4 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-500/15 dark:text-rose-300"
              >
                <MapPin className="size-4" />
                Report SOS
              </Link>
            </div>
          </div>

          {/* Kuttawaala aspect-[4/5] Showcase Frame + Floating Status Badge */}
          <div className="relative mx-auto w-full max-w-[360px] min-w-0 sm:max-w-[400px] lg:col-span-5 lg:max-w-none">
            <div className="glass-tile relative aspect-[4/4.2] w-full overflow-hidden rounded-[2rem] bg-muted/60 p-3 sm:aspect-[4/4.4]">
              <div className="relative size-full overflow-hidden rounded-[1.5rem] bg-gradient-to-b from-amber-50/70 via-background to-emerald-50/60 dark:from-zinc-900 dark:via-zinc-900 dark:to-emerald-950/30">
                <Image
                  src="/hero-baby-stray-sleeping-vector.png"
                  alt="Rescued newborn Bangladeshi Deshi puppy and kitten sleeping safely together"
                  fill
                  priority
                  sizes="(max-width: 1024px) 92vw, 440px"
                  className="object-contain p-4 transition-transform duration-500 ease-out hover:scale-[1.02]"
                />
              </div>
            </div>

            {/* Floating Live Counter Badge (positioned outside overflow-hidden so it never clips) */}
            <div className="glass-tile absolute -bottom-4 inset-x-3 z-20 rounded-2xl px-3 py-2.5 shadow-lg sm:inset-x-5 sm:px-4 sm:py-3">
              <div className="grid grid-cols-3 divide-x divide-border/70 text-center">
                <div>
                  <p className="font-display text-base font-bold leading-none sm:text-lg">
                    <GlassCounter value={VET_STATS.totalClinics} />
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-muted-foreground">Vets</p>
                </div>
                <div>
                  <p className="font-display text-base font-bold leading-none sm:text-lg">
                    <GlassCounter value={FOSTER_STATS.total} />
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-muted-foreground">Shelters</p>
                </div>
                <div>
                  <p className="font-display text-base font-bold leading-none text-emerald-700 sm:text-lg dark:text-emerald-400">
                    <GlassCounter value={VET_STATS.districtsCovered} />
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-muted-foreground">Districts</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: 6-Card Unified Platform Bento — 2 Side-by-Side on Mobile */}
        <section id="platform" className="cv-auto mt-16 sm:mt-24">
          <div className="flex flex-col items-start justify-between gap-3.5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                One Unified Network
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Everything your pet needs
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

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-7 sm:gap-4 lg:grid-cols-3">
            {CORE_CARDS.map((card, idx) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.id}
                  href={card.href}
                  className={`glass-tile gpu-card reveal-up stagger-${idx + 1} group flex min-w-0 flex-col justify-between rounded-2xl p-3.5 sm:rounded-3xl sm:p-5`}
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
                    <h3 className="mt-3 font-display text-sm font-bold leading-snug tracking-tight sm:mt-4 sm:text-lg">
                      {card.title[species]}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground sm:mt-1.5 sm:line-clamp-3 sm:text-sm">
                      {card.description[species]}
                    </p>
                  </div>
                  <p className="mt-3 border-t border-border/60 pt-2.5 text-[10px] font-semibold text-foreground/80 sm:mt-4 sm:pt-3 sm:text-xs">
                    {card.meta[species]}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Band 3: Featured Rescues & Kuttawaala Rehoming Pathways */}
        <section className="cv-auto mt-16 sm:mt-24">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Forever Homes
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-4xl">
                Featured{" "}
                <span className="bg-gradient-to-r from-emerald-600 to-amber-500 bg-clip-text text-transparent">
                  Rescues
                </span>
              </h2>
            </div>
            <Link
              href="/adopt"
              className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
            >
              Adoption Hub <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-7 sm:gap-4 lg:grid-cols-4">
            {featuredRescues.map((pet) => (
              <Link
                key={pet.id}
                href={`/adopt/${pet.id}`}
                className="glass-tile gpu-card group flex min-w-0 flex-col justify-between rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold capitalize">
                      {pet.species === "dog" ? (
                        <Dog className="size-3" />
                      ) : (
                        <Cat className="size-3" />
                      )}
                      {pet.species}
                    </span>
                    <span className="truncate text-[10px] font-medium text-muted-foreground">
                      {pet.area}
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-display text-base font-bold group-hover:text-emerald-700 sm:text-lg dark:group-hover:text-emerald-400">
                    {pet.name}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-[11px] font-medium text-muted-foreground">
                    {pet.breed} · {pet.age}
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-2 border-t border-border/60 pt-2.5 text-[10px] text-muted-foreground">
                  {pet.vaccinated && (
                    <span className="inline-flex items-center gap-0.5">
                      <CheckCircle2 className="size-3 text-emerald-600" /> Vax
                    </span>
                  )}
                  <span className="ml-auto font-semibold text-emerald-700 dark:text-emerald-400">
                    View →
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Kuttawaala Dual-Pathway Card */}
          <div className="glass-tile mt-8 rounded-3xl p-5 sm:p-8 md:p-10">
            <div className="mx-auto mb-6 max-w-2xl text-center sm:mb-8">
              <h3 className="font-display text-xl font-bold tracking-tight sm:text-3xl">
                Adopt a Pet or Give One for Adoption
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                PawNir connects individual rescuers, fosters, and adopters across Bangladesh. Choose
                your pathway below to get started:
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-5">
              <div className="flex flex-col justify-between rounded-2xl border border-border/80 bg-background/80 p-3.5 sm:p-6">
                <div className="space-y-2.5">
                  <div className="flex size-10 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-700 sm:size-12 dark:text-emerald-400">
                    <Search className="size-5 sm:size-6" />
                  </div>
                  <h4 className="font-display text-sm font-bold sm:text-xl">
                    Looking to Adopt?
                  </h4>
                  <p className="text-[11px] leading-relaxed text-muted-foreground sm:text-sm">
                    Browse rescued dogs &amp; cats across 64 districts and connect directly with
                    fosters. 100% free adoption.
                  </p>
                </div>
                <Link
                  href="/adopt"
                  className="mt-4 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-emerald-700 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 sm:min-h-11 sm:text-sm dark:bg-emerald-600"
                >
                  Browse Rescues <ArrowRight className="size-3.5" />
                </Link>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-border/80 bg-background/80 p-3.5 sm:p-6">
                <div className="space-y-2.5">
                  <div className="flex size-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-700 sm:size-12 dark:text-amber-400">
                    <HeartHandshake className="size-5 sm:size-6" />
                  </div>
                  <h4 className="font-display text-sm font-bold sm:text-xl">
                    Need to Rehome?
                  </h4>
                  <p className="text-[11px] leading-relaxed text-muted-foreground sm:text-sm">
                    Post your screened adoption plea to 17K+ dog and 450K+ cat lovers following our
                    adoption agreement.
                  </p>
                </div>
                <Link
                  href="/community"
                  className="mt-4 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-border bg-surface px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted sm:min-h-11 sm:text-sm"
                >
                  Post in Groups <ExternalLink className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Band 4: Kuttawaala PromoPetBhai Dark-Purple Card */}
        <section className="cv-auto mt-16 sm:mt-20">
          <div className="relative overflow-hidden rounded-3xl border border-purple-500/25 bg-gradient-to-br from-zinc-900 via-zinc-900 to-purple-950/90 p-7 text-center text-white shadow-lg sm:p-10 md:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-purple-500/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-fuchsia-500/15 blur-3xl"
            />

            <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-purple-400/25 bg-purple-500/15 px-3.5 py-1 text-xs font-semibold text-purple-200">
                <Sparkles className="size-3.5" />
                Official E-Commerce Partner
              </span>
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-4xl">
                Meet{" "}
                <span className="bg-gradient-to-r from-purple-300 via-fuchsia-300 to-pink-300 bg-clip-text text-transparent">
                  PetBhai.com
                </span>
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                Trusted food, litter, collars, and care essentials delivered nationwide across
                Bangladesh. External partner store — PawNir never processes retail checkout in-app.
              </p>
              <a
                href="https://www.petbhai.com"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-gradient-to-b from-purple-500 to-purple-600 px-6 text-sm font-semibold text-white shadow-[0_6px_18px_-4px_rgba(147,51,234,0.45),inset_0_1px_0_rgba(255,255,255,0.25)] transition-[transform,background-color] duration-150 hover:from-purple-400 hover:to-purple-600 active:scale-[0.98]"
              >
                <ShoppingBag className="size-4" />
                <span>Explore PetBhai Shop</span>
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>
        </section>

        {/* Band 5: Happy Tails (Kuttawaala Quote Header + 2-col Mobile Cards) */}
        <section id="stories" className="cv-auto mt-16 sm:mt-24">
          <div className="mb-8 text-center sm:mb-10">
            <div className="mx-auto mb-3 inline-flex rounded-2xl border border-amber-500/25 bg-amber-500/10 p-2.5 text-amber-600 dark:text-amber-400">
              <Quote className="size-5 sm:size-6" />
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-4xl">
              Happy Tails
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
              From street survivors to beloved family members across Bangladesh.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
            {featuredStories.map((story) => (
              <article
                key={story.id}
                className="glass-tile gpu-card flex flex-col justify-between rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between gap-1">
                    <div className="flex items-center gap-0.5">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <Star
                          key={i}
                          className="size-3 fill-amber-400 text-amber-400"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-600/12 px-1.5 py-0.5 text-[10px] font-semibold capitalize text-emerald-700 dark:text-emerald-300">
                      <ShieldCheck className="size-2.5" /> {story.species}
                    </span>
                  </div>
                  <p className="line-clamp-4 text-[11px] italic leading-relaxed text-muted-foreground sm:text-sm">
                    &ldquo;{story.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-3 border-t border-border/60 pt-2.5">
                  <p className="truncate text-xs font-bold text-foreground">{story.adopter}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Adopted {story.petName}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Band 6: Kuttawaala Incredible Transformations */}
        <section className="cv-auto mt-16 sm:mt-24">
          <div className="mb-8 text-center sm:mb-10">
            <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              <Sparkles className="size-3.5" />
              Real Life Miracles
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-4xl">
              Incredible{" "}
              <span className="bg-gradient-to-r from-amber-500 to-emerald-600 bg-clip-text text-transparent">
                Transformations
              </span>
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
              Drag the slider to compare rescue day with recovery in a loving home.
            </p>
          </div>

          <div className="mx-auto grid max-w-5xl items-center gap-6 md:grid-cols-2 md:gap-10">
            <div className="order-2 space-y-5 md:order-1">
              <div className="space-y-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400">
                    <ShieldAlert className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold sm:text-lg">The Rescue</h3>
                    <p className="text-xs text-muted-foreground sm:text-sm">
                      Found abandoned, injured, or malnourished on the street.
                    </p>
                  </div>
                </div>
                <div className="ml-5 h-8 w-px bg-border" aria-hidden="true" />
                <div className="flex items-center gap-3.5">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                    <HomeIcon className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold sm:text-lg">The Recovery</h3>
                    <p className="text-xs text-muted-foreground sm:text-sm">
                      Thriving, vaccinated, and happy inside a permanent home.
                    </p>
                  </div>
                </div>
              </div>

              <div className="glass-tile rounded-2xl p-5">
                <p className="text-xs italic leading-relaxed text-muted-foreground sm:text-sm">
                  &ldquo;We found Shonai weak and shivering near our street. With guidance from the
                  Kuttawaala community and a local vet, she recovered completely. She&apos;s now the
                  heart of our home!&rdquo;
                </p>
                <p className="mt-2.5 text-xs font-semibold text-foreground">
                  — Rupa, Adopter (রুপা)
                </p>
              </div>
            </div>

            <div className="order-1 md:order-2">
              <BeforeAfterSlider caption="Drag smoothly to compare rescue day with forever home life." />
            </div>
          </div>
        </section>

        {/* Band 7: Kuttawaala Our Mission & Impact (2-col Mobile / 4-col Desktop) */}
        <section className="cv-auto mt-16 text-center sm:mt-24">
          <div className="mx-auto max-w-2xl">
            <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              <Sparkles className="size-3.5" />
              Our Impact
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-4xl">
              Our Mission
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Supporting dog and cat rescuers, fosters, and adopters across Bangladesh through
              verified networks, vet connections, and free care resources.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
            {[
              {
                icon: Users,
                count: "547K+",
                label: "Community Reach",
                tone: "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
              },
              {
                icon: Stethoscope,
                count: `${VET_STATS.totalClinics}`,
                label: "Vets / 64 Districts",
                tone: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
              },
              {
                icon: HomeIcon,
                count: `${FOSTER_STATS.total}`,
                label: "Shelters & Fosters",
                tone: "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
              },
              {
                icon: Heart,
                count: "100%",
                label: "Free Support",
                tone: "border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-400",
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="glass-tile gpu-card rounded-2xl p-4 sm:rounded-3xl sm:p-6"
                >
                  <div
                    className={`mx-auto mb-3 flex size-11 items-center justify-center rounded-2xl border ${stat.tone}`}
                  >
                    <Icon className="size-5" />
                  </div>
                  <p className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                    {stat.count}
                  </p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:text-xs">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Band 8: Kuttawaala Ready to Make a Difference CTA + Quick Answers FAQ */}
        <section className="cv-auto mt-16 space-y-10 sm:mt-24">
          <div className="glass-tile mx-auto max-w-4xl rounded-3xl p-7 text-center sm:p-12 md:p-14">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-pulse rounded-full bg-emerald-500 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-600" />
              </span>
              United rescue network across Bangladesh
            </div>

            <h2 className="mt-5 font-display text-2xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              Ready to Make a Difference?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Join our community of dog and cat lovers and help create a safer, kinder world for
              street animals in Bangladesh.
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/adopt"
                className="group inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-emerald-700 px-6 text-sm font-bold text-white shadow-lg shadow-emerald-700/20 transition-colors hover:bg-emerald-800 sm:w-auto dark:bg-emerald-600"
              >
                <Heart className="size-4 fill-current" />
                <span>Adopt a Pet</span>
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/volunteer"
                className="group inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full border border-border bg-background/85 px-6 text-sm font-bold text-foreground transition-colors hover:bg-muted sm:w-auto"
              >
                <HeartHandshake className="size-4 text-amber-600 dark:text-amber-400" />
                <span>Become a Volunteer</span>
                <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
              </Link>
            </div>
          </div>

          <div>
            <h2 className="mb-4 font-display text-2xl font-bold tracking-tight">Quick Answers</h2>
            <GlassAccordion variant="tiles" defaultValue={["united"]}>
              {HOME_FAQ.map((item) => (
                <GlassAccordionItem key={item.value} value={item.value}>
                  <GlassAccordionTrigger>{item.question}</GlassAccordionTrigger>
                  <GlassAccordionContent>{item.answer}</GlassAccordionContent>
                </GlassAccordionItem>
              ))}
            </GlassAccordion>
          </div>
        </section>
      </main>

      <SiteFooter />
      <MobileBottomNav />
      <EmergencyFAB />
    </div>
  );
}
