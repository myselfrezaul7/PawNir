"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Cat,
  Dog,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { GlassButton, GlassTabs } from "@/components/liquid-glass";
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
      all: "Verified Vet Directory",
      dog: "Canine Vets & 24/7 Care",
      cat: "Feline Vets & 24/7 Care",
    },
    description: {
      all: `${VET_STATS.totalClinics} verified clinics across all ${VET_STATS.districtsCovered} districts with clustered map view and DLS 16358.`,
      dog: `Trauma, rabies shots, and spay/neuter hospitals across ${VET_STATS.districtsCovered} districts with partner booking.`,
      cat: `Feline-friendly clinics for Tricat vaccines, surgery, and 24/7 emergencies across Bangladesh.`,
    },
    meta: {
      all: `${VET_STATS.emergencyCenters} emergency hospitals`,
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
      all: "Free Rescue Adoption",
      dog: "Adopt a Deshi Dog",
      cat: "Adopt a Deshi Cat",
    },
    description: {
      all: "Screened, zero-fee adoptions uniting our 17K+ dog and 450K+ cat communities with printable agreements.",
      dog: `${COMMUNITY_BRIDGES.dogs.followers}. Connect directly with dog rescuers and fosters.`,
      cat: `${COMMUNITY_BRIDGES.cats.followers}. Window-netting safety checks and direct foster contact.`,
    },
    meta: {
      all: `${ANIMALS.length} open rescues`,
      dog: `${ANIMALS.filter((a) => a.species === "dog").length} dogs listed`,
      cat: `${ANIMALS.filter((a) => a.species === "cat").length} cats listed`,
    },
    tone: "bg-amber-600/12 text-amber-800 dark:text-amber-300",
  },
  {
    id: "sos",
    href: "/lost-found",
    icon: MapPin,
    title: {
      all: "Lost & Found SOS",
      dog: "Dog Rescue & Alerts",
      cat: "Cat Rescue & Alerts",
    },
    description: {
      all: "Track nearby missing pets, pin locations on the map, and send urgent alerts through our 4-step report flow.",
      dog: "Report missing or injured street dogs and coordinate rapid neighborhood sightings.",
      cat: "Share collar photos, balcony-fall alerts, and nearby cat sightings with local rescuers.",
    },
    meta: {
      all: "4-step emergency wizard",
      dog: "Instant local alerts",
      cat: "Instant local alerts",
    },
    tone: "bg-rose-600/12 text-rose-700 dark:text-rose-300",
  },
  {
    id: "guides",
    href: "/guides",
    icon: BookOpen,
    title: {
      all: "Care Guides Library",
      dog: "Deshi Dog Care Guides",
      cat: "Deshi Cat Care Guides",
    },
    description: {
      all: "Nutrition, vaccination checklists, toxicity safety, and first-week essentials tailored for Bangladesh.",
      dog: "New Dog Checklist, Desi Dog Diet Guide, and 24/7 Emergency Vet List.",
      cat: "New Kitten Checklist, Cat Nutrition & Toxicity Guide, and window netting tips.",
    },
    meta: {
      all: `${CARE_RESOURCES.length} verified guides`,
      dog: `${CARE_RESOURCES.filter((g) => g.species !== "cat").length} dog guides`,
      cat: `${CARE_RESOURCES.filter((g) => g.species !== "dog").length} cat guides`,
    },
    tone: "bg-stone-500/12 text-stone-700 dark:text-stone-300",
  },
];

const HOME_FAQ = [
  {
    value: "united",
    question: "Why did Kuttawaala and Catwaala unite under PawNir?",
    answer:
      "Combining both communities gives Bangladesh one faster, stronger network for street dogs and cats—bringing verified vets, free adoptions, rescue alerts, and care guides together without splitting volunteers.",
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

  const featuredStories = useMemo(() => {
    const pool =
      species === "all"
        ? HAPPY_TAILS.slice(0, 3)
        : HAPPY_TAILS.filter((s) => s.species === species).slice(0, 3);
    return pool;
  }, [species]);

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-8 sm:px-8 sm:pt-14 md:pb-20">
        {/* Band 1: Calm Editorial Hero */}
        <section className="reveal-up grid w-full items-center gap-8 lg:grid-cols-12 lg:gap-14">
          <div className="min-w-0 lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-surface px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              {VET_STATS.districtsCovered} Districts · {VET_STATS.totalClinics} Verified Vets
            </p>

            <h1 className="mt-5 break-words font-display text-[2.15rem] font-bold leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.5rem]">
              {t.hero.titlePrefix}{" "}
              <span className="text-emerald-700 dark:text-emerald-400">{t.hero.titleAccent}</span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
              Verified veterinary care, free dog and cat adoption, live lost-pet alerts, and trusted
              guides—united under one roof.
            </p>

            <div className="mt-6 w-full max-w-lg">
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
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <GlassButton
                material="tinted"
                className="min-h-11 w-full justify-center bg-emerald-700 text-white hover:bg-emerald-800 sm:w-auto dark:bg-emerald-600"
                asChild
              >
                <Link href="/vets">
                  Find a Verified Vet
                  <ArrowUpRight className="size-4" />
                </Link>
              </GlassButton>
              <GlassButton asChild className="min-h-11 w-full justify-center sm:w-auto">
                <Link href="/adopt">Adopt a Pet</Link>
              </GlassButton>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <div className="overflow-hidden rounded-[1.75rem] border border-border/80 bg-surface p-3 shadow-sm sm:rounded-[2rem] sm:p-4">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted">
                <Image
                  src="/hero-baby-stray-sleeping-vector.png"
                  alt="Rescued newborn Bangladeshi Deshi puppy and kitten sleeping safely together"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 460px"
                  className="object-contain p-4"
                />
              </div>
              <div className="mt-3 grid grid-cols-3 divide-x divide-border/70 rounded-2xl bg-background px-2 py-3 text-center">
                <div>
                  <p className="font-display text-lg font-bold leading-none">
                    {VET_STATS.totalClinics}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">Verified Vets</p>
                </div>
                <div>
                  <p className="font-display text-lg font-bold leading-none">
                    {VET_STATS.districtsCovered}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">Districts</p>
                </div>
                <div>
                  <p className="font-display text-lg font-bold leading-none text-emerald-700 dark:text-emerald-400">
                    16358
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">DLS Helpline</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: Focused 4-Card Bento + Species Filter */}
        <section id="platform" className="cv-auto mt-16 sm:mt-24">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                One Unified Network
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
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

          <div className="mt-6 grid gap-4 sm:mt-8 sm:grid-cols-2">
            {CORE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.id}
                  href={card.href}
                  className="gpu-card group flex min-w-0 flex-col justify-between rounded-2xl border border-border/80 bg-surface p-5 hover:border-emerald-600/40 hover:shadow-md sm:p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl ${card.tone}`}
                      >
                        <Icon className="size-5" />
                      </span>
                      <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold tracking-tight sm:text-xl">
                      {card.title[species]}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {card.description[species]}
                    </p>
                  </div>
                  <p className="mt-4 border-t border-border/60 pt-3 text-xs font-semibold text-foreground/80">
                    {card.meta[species]}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Band 3: 120Hz Transformations & Curated Happy Tails */}
        <section id="stories" className="cv-auto mt-16 sm:mt-24">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Real Transformations
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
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

          <div className="mt-6 grid items-start gap-6 sm:mt-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <BeforeAfterSlider caption="Drag to compare rescue day with life in a loving home." />
            </div>
            <div className="grid gap-3 lg:col-span-6">
              {featuredStories.map((story) => (
                <article
                  key={story.id}
                  className="gpu-card rounded-2xl border border-border/80 bg-surface p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold">{story.petName}</h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/12 px-2 py-0.5 text-[11px] font-semibold capitalize text-emerald-700 dark:text-emerald-300">
                      <ShieldCheck className="size-3" /> {story.species}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    “{story.quote}”
                  </p>
                  <p className="mt-2 text-xs font-semibold text-foreground/80">— {story.adopter}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Band 4: Clean Ecosystem Partner + Tight FAQ */}
        <section className="cv-auto mt-16 space-y-10 sm:mt-24">
          <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-border/80 bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Official Store Partner
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">PetBhai.com</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Trusted food, litter, collars, and essentials delivered across Bangladesh. External
                partner link—zero in-app retail clutter.
              </p>
            </div>
            <GlassButton asChild className="min-h-11 shrink-0">
              <a href="https://www.petbhai.com" target="_blank" rel="noopener noreferrer">
                Visit PetBhai Store <ArrowUpRight className="size-4" />
              </a>
            </GlassButton>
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
