import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Cat, Droplets, HeartHandshake, MapPin } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";
import { ANIMALS, COMMUNITY_BRIDGES, HAPPY_TAILS } from "@/data/animals";
import { BLOOD_DONORS } from "@/data/donors";
import { CARE_RESOURCES } from "@/data/resources";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

const DESCRIPTION =
  "The unified home for Catwaala's cat community on PawNir: rescued Deshi cat adoptions, Happy Tails, urgent SOS alerts, feline blood donors, and care guides.";

export const metadata: Metadata = buildPageMetadata({
  title: "Cats — Street Cat Rescue, Adoption & Care in Bangladesh",
  description: DESCRIPTION,
  path: "/cats",
  keywords: [
    "cat rescue Bangladesh",
    "Catwaala PawNir",
    "adopt kitten Dhaka",
    "feline blood donor Bangladesh",
    "cat care guide Bangladesh",
  ],
});

export default function CatsPage() {
  const catStories = HAPPY_TAILS.filter((s) => s.species === "cat");
  const catGuides = CARE_RESOURCES.filter((r) => r.species !== "dog");
  const catDonors = BLOOD_DONORS.filter((d) => d.species === "cat").length;
  const openCats = ANIMALS.filter((a) => a.species === "cat" && a.status === "open");

  const collectionJsonLd = buildCollectionPageJsonLd({
    name: "PawNir Cats Hub — Rescue, Adoption & Care",
    description: DESCRIPTION,
    path: "/cats",
    items: [
      ...openCats.map((c) => ({
        name: `Adopt ${c.name} (${c.breed}, ${c.area})`,
        url: `/adopt/${c.id}`,
        description: c.description,
      })),
      ...catGuides.map((g) => ({
        name: g.title,
        url: `/guides/${g.slug}`,
        description: g.summary,
      })),
    ],
  });

  return (
    <PageShell>
      <JsonLd data={collectionJsonLd} />
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Cats", path: "/cats" }])} />
      <section className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/15 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <Cat className="size-3.5" />
          Formerly Catwaala · Now on PawNir
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Every street cat deserves a loving home.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {COMMUNITY_BRIDGES.cats.followers}. Connect with cat rescuers, fosters, verified vets, and
          adoption families across all 64 districts of Bangladesh.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <GlassLinkButton
            href="/cats/adopt"
            material="tinted"
            className="min-h-11 w-full justify-center bg-emerald-700 text-white hover:bg-emerald-800 sm:w-auto dark:bg-emerald-600"
          >
            <HeartHandshake className="size-4" />
            Adopt a Cat
          </GlassLinkButton>
          <GlassLinkButton href="/cats/report" className="min-h-11 w-full justify-center sm:w-auto">
            <MapPin className="size-4" />
            Report Lost / Injured Cat
          </GlassLinkButton>
        </div>
      </section>

      <section className="mt-12 grid grid-cols-2 gap-2.5 sm:gap-4 sm:grid-cols-3">
        <div className="glass-tile gpu-card rounded-2xl border border-border/70 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Open Adoptions
          </p>
          <p className="mt-2 font-display text-3xl font-bold">{openCats.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">Plus live posts in our 450K+ community</p>
        </div>
        <div className="glass-tile gpu-card rounded-2xl border border-border/70 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Feline Blood Donors
          </p>
          <p className="mt-2 font-display text-3xl font-bold">{catDonors}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <Droplets className="size-3.5 text-rose-600" /> Type A / B / AB privacy-first registry
          </p>
        </div>
        <div className="glass-tile gpu-card rounded-2xl border border-border/70 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Facebook Community
          </p>
          <a
            href={COMMUNITY_BRIDGES.cats.pageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 font-display text-lg font-bold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            Visit 450K+ Community <ArrowUpRight className="size-4" />
          </a>
          <p className="mt-1 text-xs text-muted-foreground">Direct rescuer &amp; foster coordination</p>
        </div>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold tracking-tight">Happy Tails (Cats)</h2>
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {catStories.map((story) => (
            <div key={story.id} className="glass-tile gpu-card rounded-2xl border border-border/70 p-4">
              <p className="font-display text-base font-bold">{story.petName}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">“{story.quote}”</p>
              <p className="mt-3 text-xs font-semibold text-foreground">
                — {story.adopter}
                {story.durationLabel ? ` · ${story.durationLabel}` : ""}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14" id="faq">
        <h2 className="font-display text-2xl font-bold tracking-tight">Cat Care Guides</h2>
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-4 sm:grid-cols-3">
          {catGuides.map((g) => (
            <Link
              key={g.slug}
              href={`/guides/${g.slug}`}
              className="group rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-emerald-600/50"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                <BookOpen className="size-3.5" /> {g.category} · {g.readTime}
              </span>
              <h3 className="mt-2 font-display text-lg font-semibold group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                {g.title}
              </h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{g.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
