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
  Dog,
  Droplets,
  Hand,
  HeartHandshake,
  Home,
  MapPin,
  ShieldCheck,
  Stethoscope,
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
    tone: "bg-amber-600/12 text-amber-800 dark:text-amber-300",
  },
  {
    id: "fosters",
    href: "/fosters",
    icon: Home,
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
      all: "4-step emergency report with GPS pin & 5 MB photo upload.",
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
        icon: <Home className="size-4" />,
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

      <main className="mx-auto w-full max-w-6xl px-3.5 pb-28 pt-6 sm:px-8 sm:pt-12 md:pb-20">
        {/* Band 1: Editorial Hero + Live Counters */}
        <section className="reveal-up grid w-full items-center gap-7 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-surface/90 px-3 py-1 text-[11px] font-semibold text-muted-foreground sm:text-xs">
              <span className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              {VET_STATS.districtsCovered} Districts · {VET_STATS.totalClinics} Vets · {FOSTER_STATS.total} Shelters
            </p>

            <h1 className="mt-4 break-words font-display text-[2.05rem] font-bold leading-[1.06] tracking-tight sm:mt-5 sm:text-5xl lg:text-[3.5rem]">
              {t.hero.titlePrefix}{" "}
              <span className="text-emerald-700 dark:text-emerald-400">{t.hero.titleAccent}</span>
            </h1>

            <p className="mt-3.5 max-w-lg text-sm leading-relaxed text-muted-foreground sm:mt-4 sm:text-base">
              Verified veterinary care, nationwide shelters &amp; fosters, free dog and cat adoption,
              and live rescue alerts—united under one fast home.
            </p>

            <div className="mt-5 w-full max-w-lg sm:mt-6">
              <GlassSearch
                label={t.hero.searchLabel}
                placeholder={t.hero.searchPlaceholder}
                layers={searchLayers}
                className="w-full"
                onAction={handleSearchAction}
              />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:flex sm:items-center sm:gap-3">
              <GlassButton
                material="tinted"
                className="min-h-11 w-full justify-center bg-emerald-700 text-white hover:bg-emerald-800 sm:w-auto dark:bg-emerald-600"
                asChild
              >
                <Link href="/vets">
                  Find a Vet
                  <ArrowUpRight className="size-4" />
                </Link>
              </GlassButton>
              <GlassButton asChild className="min-h-11 w-full justify-center sm:w-auto">
                <Link href="/report">Report SOS</Link>
              </GlassButton>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <div className="glass-tile overflow-hidden rounded-[1.75rem] p-3 sm:rounded-[2rem] sm:p-4">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted/80">
                <Image
                  src="/hero-baby-stray-sleeping-vector.png"
                  alt="Rescued newborn Bangladeshi Deshi puppy and kitten sleeping safely together"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 460px"
                  className="object-contain p-3 sm:p-4"
                />
              </div>
              <div className="mt-3 grid grid-cols-3 divide-x divide-border/70 rounded-2xl bg-background/85 px-2 py-3 text-center">
                <div>
                  <p className="font-display text-lg font-bold leading-none sm:text-xl">
                    <GlassCounter value={VET_STATS.totalClinics} />
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-muted-foreground sm:text-[11px]">
                    Verified Vets
                  </p>
                </div>
                <div>
                  <p className="font-display text-lg font-bold leading-none sm:text-xl">
                    <GlassCounter value={FOSTER_STATS.total} />
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-muted-foreground sm:text-[11px]">
                    Shelters/Fosters
                  </p>
                </div>
                <div>
                  <p className="font-display text-lg font-bold leading-none text-emerald-700 sm:text-xl dark:text-emerald-400">
                    16358
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-muted-foreground sm:text-[11px]">
                    DLS Helpline
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: 6-Card Bento — 2 Side-by-Side on Mobile */}
        <section id="platform" className="cv-auto mt-14 sm:mt-20">
          <div className="flex flex-col items-start justify-between gap-3.5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                One Unified Network
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Everything your pet needs
              </h2>
            </div>

            <div className="max-w-full overflow-x-auto sm:overflow-visible">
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

        {/* Band 3: 120Hz Transformations & 2-Column Happy Tails */}
        <section id="stories" className="cv-auto mt-14 sm:mt-20">
          <div className="flex flex-col items-start justify-between gap-2.5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Real Transformations
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                From rescue day to forever home
              </h2>
            </div>
            <Link
              href="/adopt"
              className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
            >
              Browse adoptions <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-5 grid items-start gap-4 sm:mt-7 sm:gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <BeforeAfterSlider caption="Drag to compare rescue day with life in a loving home." />
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:col-span-7">
              {featuredStories.map((story) => (
                <article
                  key={story.id}
                  className="glass-tile gpu-card flex flex-col justify-between rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <h3 className="truncate font-display text-sm font-bold sm:text-base">
                        {story.petName}
                      </h3>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-600/12 px-1.5 py-0.5 text-[10px] font-semibold capitalize text-emerald-700 dark:text-emerald-300">
                        <ShieldCheck className="size-2.5" /> {story.species}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-3 text-[11px] leading-relaxed text-muted-foreground sm:text-sm">
                      “{story.quote}”
                    </p>
                  </div>
                  <p className="mt-2.5 text-[10px] font-semibold text-foreground/80 sm:text-xs">
                    — {story.adopter}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Band 4: Volunteer Spotlight + PetBhai Partner (2-col) + Quick FAQ */}
        <section className="cv-auto mt-14 space-y-8 sm:mt-20 sm:space-y-10">
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            <div className="glass-tile flex flex-col justify-between rounded-2xl p-4 sm:rounded-3xl sm:p-7">
              <div>
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 sm:size-10 dark:text-amber-400">
                  <Hand className="size-4 sm:size-5" />
                </span>
                <h2 className="mt-3 font-display text-base font-bold tracking-tight sm:text-2xl">
                  Be a Volunteer
                </h2>
                <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground sm:text-sm">
                  Join the Rescue Squad for fostering, vet transport, field rescues, or adoption events.
                </p>
              </div>
              <div className="mt-4">
                <GlassButton
                  material="tinted"
                  asChild
                  className="min-h-10 w-full justify-center bg-amber-500 text-xs text-zinc-950 hover:bg-amber-400 sm:min-h-11 sm:w-auto sm:text-sm"
                >
                  <Link href="/volunteer">
                    Join Squad <ArrowRight className="size-3.5" />
                  </Link>
                </GlassButton>
              </div>
            </div>

            <div className="glass-tile flex flex-col justify-between rounded-2xl p-4 sm:rounded-3xl sm:p-7">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground sm:text-xs">
                  Store Partner
                </p>
                <h2 className="mt-2 font-display text-base font-bold tracking-tight sm:mt-3 sm:text-2xl">
                  PetBhai.com
                </h2>
                <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground sm:text-sm">
                  Trusted pet food, litter, and essentials delivered nationwide. External partner link.
                </p>
              </div>
              <div className="mt-4">
                <GlassButton asChild className="min-h-10 w-full justify-center text-xs sm:min-h-11 sm:w-auto sm:text-sm">
                  <a href="https://www.petbhai.com" target="_blank" rel="noopener noreferrer">
                    Visit Store <ArrowUpRight className="size-3.5" />
                  </a>
                </GlassButton>
              </div>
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
