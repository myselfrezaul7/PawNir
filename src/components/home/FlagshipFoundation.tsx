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
  Search,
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

type SpeciesFilter = "all" | "dog" | "cat";

type PillarCard = {
  id: string;
  title: string;
  subtitle: string;
  meta: string;
  species: SpeciesFilter[];
  badge: string;
  badgeTone: string;
  href: string;
  icon: typeof Stethoscope;
};

const PAWNIR_PILLARS: PillarCard[] = [
  {
    id: "vets",
    title: "64-District Vet Directory & Booking",
    subtitle:
      "Merging 118 Kuttawaala and 101 Catwaala verified clinics into one searchable national directory with online/clinic slot booking and DLS 16358 helpline access.",
    meta: "Phase 1 & 3 · ~135+ unique centers",
    species: ["all", "dog", "cat"],
    badge: "24/7 + Booking",
    badgeTone: "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300",
    href: "#roadmap",
    icon: Stethoscope,
  },
  {
    id: "adopt",
    title: "Unified Dog & Cat Adoption Hub",
    subtitle:
      "One home for rescued Deshi puppies and kittens, bridging our 17K+ Kuttawaala and 450K+ Catwaala communities with PawNir-branded PDF adoption agreements.",
    meta: "Phase 4 · Free & screened",
    species: ["all", "dog", "cat"],
    badge: "Adopt, Don't Shop",
    badgeTone: "bg-amber-600/15 text-amber-800 dark:text-amber-300",
    href: "#roadmap",
    icon: HeartHandshake,
  },
  {
    id: "lost-found",
    title: "Live Lost, Found & Injured Rescue",
    subtitle:
      "Combines the 4-step emergency report wizard with real-time nearby sightings, area alert subscriptions, and one-tap mark-as-reunited workflows.",
    meta: "Phase 4 · Real-time alerts",
    species: ["all", "dog", "cat"],
    badge: "SOS Ready",
    badgeTone: "bg-rose-600/15 text-rose-700 dark:text-rose-300",
    href: "#roadmap",
    icon: MapPin,
  },
  {
    id: "donors",
    title: "Pet Blood Donor Network",
    subtitle:
      "Privacy-first donor registry covering feline (A / B / AB) and canine (DEA 1.1− / +) compatibility with consent-based connection requests.",
    meta: "Phase 5 · PawNir exclusive",
    species: ["all", "dog", "cat"],
    badge: "Consent-First",
    badgeTone: "bg-rose-600/15 text-rose-700 dark:text-rose-300",
    href: "#roadmap",
    icon: Droplets,
  },
  {
    id: "fosters",
    title: "Verified Foster & Shelter Network",
    subtitle:
      "Discover trusted home fosters and recovery spaces with isolation capacity tags, Google Maps directions, and operator-verified reviews.",
    meta: "Phase 5 · Verified reviews",
    species: ["all", "dog", "cat"],
    badge: "Map Integrated",
    badgeTone: "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300",
    href: "#roadmap",
    icon: HomeIcon,
  },
  {
    id: "knowledge",
    title: "Care Library, Quiz & Memorial Wall",
    subtitle:
      "All Kuttawaala & Catwaala guides, Deshi nutrition FAQs, dual-species matchmaker quiz, and the Rainbow Bridge Memorial Sanctuary preserved in EN & BN.",
    meta: "Phase 5 · EN / বাংলা",
    species: ["all", "dog", "cat"],
    badge: "Zero Loss",
    badgeTone: "bg-stone-500/15 text-stone-700 dark:text-stone-300",
    href: "#consolidation",
    icon: BookOpen,
  },
];

const SEARCH_LAYERS: GlassSearchLayer[] = [
  {
    value: "vets",
    label: "Vets",
    icon: <Stethoscope className="size-4" />,
    items: [
      { value: "cvasu-ctg", label: "CVASU Teaching Veterinary Hospital", description: "Khulshi, Chattogram · University & Emergency" },
      { value: "ld-uttara", label: "LD Veterinary Hospital", description: "Sector 7, Uttara, Dhaka · 24/7 Emergency" },
      { value: "bau-mym", label: "BAU Veterinary Teaching Hospital", description: "Mymensingh · Surgery & Diagnostics" },
      { value: "dls-16358", label: "DLS National Vet Helpline (16358)", description: "All 64 Districts · Toll-free govt support" },
    ],
  },
  {
    value: "adopt",
    label: "Adopt",
    icon: <HeartHandshake className="size-4" />,
    items: [
      { value: "mimi", label: "Mimi — Deshi Billi Mix", description: "Dhanmondi, Dhaka · Vaccinated & indoor" },
      { value: "buddy", label: "Buddy — Deshi Rescue Mix", description: "Uttara Sector 7, Dhaka · 10 months" },
      { value: "kuttawaala-fb", label: "Kuttawaala Dog Community (17K+)", description: "Direct rescuer & foster bridge" },
      { value: "catwaala-fb", label: "Catwaala Cat Community (450K+)", description: "Direct rescuer & foster bridge" },
    ],
  },
  {
    value: "guides",
    label: "Guides",
    icon: <BookOpen className="size-4" />,
    items: [
      { value: "new-dog", label: "New Dog Checklist", description: "From Kuttawaala · 6 min read" },
      { value: "new-kitten", label: "New Kitten Checklist", description: "From Catwaala · 6 min read" },
      { value: "dog-diet", label: "Desi Dog Diet Guide", description: "Safe foods in Bangladesh · 7 min" },
      { value: "cat-nutrition", label: "Cat Nutrition & Toxicity Guide", description: "Safe foods & window netting · 7 min" },
    ],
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
    question: "What powers the new PawNir v2 interface?",
    answer:
      "PawNir v2 uses Next.js 16, React 19, Tailwind CSS v4, and Liquid Glass UI v4.0 (onemorethink.dev)—a single shared WebGL2 renderer that pauses completely when idle and gracefully falls back to plain CSS when WebGL2 is unavailable or reduced motion is preferred.",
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

  const visiblePillars = useMemo(
    () => PAWNIR_PILLARS.filter((pillar) => pillar.species.includes(species)),
    [species],
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Quiet Editorial Header */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="relative size-9 overflow-hidden rounded-xl border border-border bg-surface">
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
            <div>
              <p className="font-display text-base font-bold leading-none tracking-tight">PawNir</p>
              <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                Kuttawaala + Catwaala · BD
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
            <a href="#pillars" className="transition-colors hover:text-foreground">
              Platform
            </a>
            <a href="#consolidation" className="transition-colors hover:text-foreground">
              Consolidation
            </a>
            <a href="#roadmap" className="transition-colors hover:text-foreground">
              Roadmap
            </a>
          </nav>

          <GlassButtonGroup aria-label="Theme and emergency actions" className="shrink-0">
            <GlassButtonGroupItem
              aria-label="Toggle color theme"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            >
              {mounted && resolvedTheme === "dark" ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )}
            </GlassButtonGroupItem>
            <GlassButtonGroupItem
              onClick={() => {
                if (typeof navigator !== "undefined" && navigator.clipboard) {
                  void navigator.clipboard.writeText("16358");
                }
                toast.success("DLS Helpline copied: 16358", {
                  description: "Bangladesh toll-free government veterinary support.",
                });
              }}
            >
              <Phone className="size-3.5" />
              <span className="hidden sm:inline">16358</span>
            </GlassButtonGroupItem>
          </GlassButtonGroup>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
        {/* Hero Stage */}
        <section className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="mb-5 flex flex-wrap items-center gap-2.5">
              <GlassBadge className="bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">
                v2.0 Foundation · Live
              </GlassBadge>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Sparkles className="size-3.5 text-amber-600 dark:text-amber-400" />
                Liquid Glass UI v4.0 · WebGL2
              </span>
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              One home for every paw in{" "}
              <span className="text-emerald-700 dark:text-emerald-400">Bangladesh.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Uniting <strong className="font-semibold text-foreground">Kuttawaala</strong> and{" "}
              <strong className="font-semibold text-foreground">Catwaala</strong> under{" "}
              <strong className="font-semibold text-foreground">PawNir</strong>—bringing 64-district
              veterinary care, rescue adoptions, live lost-pet alerts, blood donors, and foster
              homes onto one calm, fast platform.
            </p>

            {/* Multi-layer Liquid Glass Search */}
            <div className="mt-7 max-w-xl">
              <GlassSearch
                label="Search PawNir"
                placeholder="Search vets, rescued pets, or care guides…"
                layers={SEARCH_LAYERS}
                onAction={(item, layer) => {
                  toast.info(`${layer.label}: ${item.label}`, {
                    description: item.description || "Preview item ready for Phase 1–5 data wiring.",
                  });
                }}
              />
              <p className="mt-2.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Search className="size-3" />
                Try typing <span className="font-medium text-foreground">Dhaka</span>,{" "}
                <span className="font-medium text-foreground">16358</span>, or{" "}
                <span className="font-medium text-foreground">Mimi</span>.
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <GlassButton
                material="tinted"
                className="bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600"
                asChild
              >
                <a href="#pillars">
                  Explore unified platform
                  <ArrowUpRight className="size-4" />
                </a>
              </GlassButton>
              <GlassButton asChild>
                <a href="#consolidation">Consolidation FAQ</a>
              </GlassButton>
            </div>
          </div>

          {/* Hero Artwork Card */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[2rem] border border-border bg-muted p-4 shadow-sm">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-surface">
                <Image
                  src="/hero-baby-stray-sleeping-vector.png"
                  alt="Rescued newborn Bangladeshi Deshi puppy and kitten sleeping safely together"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 460px"
                  className="object-contain p-4"
                />
              </div>
              <GlassCard className="mt-4 flex items-center justify-between gap-4 rounded-2xl px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">Every fragile life matters</p>
                  <p className="truncate text-xs text-muted-foreground">
                    17K+ Dog · 450K+ Cat · 64 Districts
                  </p>
                </div>
                <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-600/15 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <ShieldCheck className="size-3.5" />
                  Verified
                </span>
              </GlassCard>
            </div>
          </div>
        </section>

        {/* Species Tabs & Core Pillars */}
        <section id="pillars" className="mt-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Unified Ecosystem
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Six pillars. Zero fragmentation.
              </h2>
            </div>

            <GlassTabs<SpeciesFilter>
              aria-label="Filter platform by species"
              value={species}
              onValueChange={setSpecies}
              options={[
                { value: "all", label: "All Paws" },
                { value: "dog", label: "Dogs", icon: <Dog className="size-3.5" /> },
                { value: "cat", label: "Cats", icon: <Cat className="size-3.5" /> },
              ]}
            />
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <GlassCard
                  key={pillar.id}
                  className="flex h-full flex-col justify-between rounded-2xl border border-border/70 p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex size-10 items-center justify-center rounded-xl bg-muted text-foreground">
                        <Icon className="size-5" />
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${pillar.badgeTone}`}
                      >
                        {pillar.badge}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {pillar.subtitle}
                    </p>
                  </div>
                  <p className="mt-5 border-t border-border/60 pt-3 text-xs font-medium text-muted-foreground">
                    {pillar.meta}
                  </p>
                </GlassCard>
              );
            })}
          </div>
        </section>

        {/* Consolidation Status & PetBhai Partner */}
        <section id="roadmap" className="mt-20 grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8 lg:col-span-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Build Roadmap (PLAN.md)
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight">
              Phased migration from three repos to one flagship
            </h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                ["Phase 0", "Foundation & Agent OS", "Complete", true],
                ["Phase 1", "Deduplicated 64-District Vets + Rules", "Next", false],
                ["Phase 2", "Flagship Hero & Mobile Tab Bar", "Queued", false],
                ["Phase 3", "Vet Finder & Slot-Safe Booking", "Queued", false],
                ["Phase 4", "Adoption Hub & Lost/Found SOS", "Queued", false],
                ["Phase 5–6", "Blood Donors, Admin & 301 Sunset", "Queued", false],
              ].map(([phase, label, status, done]) => (
                <div
                  key={phase as string}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background px-4 py-3"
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

          <div className="flex flex-col justify-between rounded-3xl border border-border bg-surface p-6 sm:p-8 lg:col-span-4">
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
              <GlassButton asChild className="w-full justify-center">
                <a href="https://www.petbhai.com" target="_blank" rel="noopener noreferrer">
                  Visit PetBhai Store
                  <ArrowUpRight className="size-4" />
                </a>
              </GlassButton>
            </div>
          </div>
        </section>

        {/* Consolidation FAQ */}
        <section id="consolidation" className="mt-20">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Transition FAQ
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Consolidating Kuttawaala &amp; Catwaala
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

      <footer className="border-t border-border/80 bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-8">
          <p>© 2026 PawNir — Animal Safety &amp; Care Network, Bangladesh.</p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://www.kuttawaala.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              Kuttawaala (Dogs)
            </a>
            <a
              href="https://www.catwaala.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              Catwaala (Cats)
            </a>
            <a
              href="https://www.petbhai.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              PetBhai Shop
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
