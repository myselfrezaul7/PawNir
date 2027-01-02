import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  ChevronRight,
  ExternalLink,
  HeartHandshake,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { CARE_RESOURCES } from "@/data/resources";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

const DESCRIPTION =
  "Connect with Bangladesh's largest unified dog and cat welfare communities — Kuttawaala (80K+ & 17K+) and Catwaala (450K+) — now united under PawNir.";

export const metadata: Metadata = buildPageMetadata({
  title: "Community Hub",
  ogTitle: "PawNir Community Hub — Dog & Cat Welfare Groups",
  description: DESCRIPTION,
  path: "/community",
  keywords: [
    "Kuttawaala Facebook group",
    "Catwaala community",
    "animal rescue community Bangladesh",
    "dog welfare groups",
    "cat welfare Bangladesh",
  ],
});

const COMMUNITIES = [
  {
    name: "Catwaala Rescue & Adoption Group",
    size: "450K+ members",
    focus: "Cats & Kittens",
    description:
      "Bangladesh's largest feline rescue, medical Q&A, foster coordination, and screened free-adoption community.",
    href: "https://www.facebook.com/groups/catwaala",
  },
  {
    name: "Kuttawaala Official Page",
    size: "80K+ followers",
    focus: "Deshi Dogs",
    description:
      "Daily street dog welfare updates, anti-rabies vaccination awareness, rescue alerts, and happy adoption stories.",
    href: "https://www.facebook.com/kuttawaalaa/",
  },
  {
    name: "Kuttawaala Adoption Group",
    size: "17K+ members",
    focus: "Dog Rescue",
    description:
      "Dedicated community helping rescued Deshi puppies and dogs find safe, permanent homes across Bangladesh.",
    href: "https://www.facebook.com/groups/721498465956239/",
  },
];

const GUIDELINES = [
  "Never post fake or exaggerated emergency requests — include area, time, and a clear landmark.",
  "Respect animal safety: do not share exact street locations of vulnerable kittens publicly if risk of harm exists.",
  "Free adoptions only on PawNir communities — buying, selling, or backyard breeding posts are removed.",
  "No harassment or unverified phone doxxing. Use PawNir's private blood donor request flow for donor matching.",
];

export default function CommunityPage() {
  return (
    <PageShell>
      <JsonLd
        data={buildCollectionPageJsonLd({
          name: "PawNir Animal Welfare Community Hub",
          description: DESCRIPTION,
          path: "/community",
          items: COMMUNITIES.map((c) => ({
            name: `${c.name} (${c.size})`,
            url: c.href,
            description: c.description,
          })),
        })}
      />
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Community", path: "/community" }])} />
      {/* Kuttawaala Centered Community Hero */}
      <section className="mx-auto mb-12 max-w-3xl text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-blue-700 dark:text-blue-300">
          United Welfare Network
        </p>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          One Community for Every Paw
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Join our pack of dog and cat lovers across Bangladesh — from adoption drives to vaccination
          camps, Kuttawaala and Catwaala keep active groups united here on PawNir.
        </p>

        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="https://www.facebook.com/groups/catwaala"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#1877F2] px-6 text-sm font-semibold text-white shadow-[0_6px_18px_-4px_rgba(24,119,242,0.4)] transition-[transform,background-color] duration-150 hover:bg-[#166fe5] active:scale-[0.98] sm:w-auto"
          >
            <Users className="size-4" />
            <span>Catwaala Group (450K+)</span>
            <ChevronRight className="size-4 opacity-80 transition-transform group-hover:translate-x-0.5" />
          </a>
          <a
            href="https://www.facebook.com/kuttawaalaa/"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-surface/90 px-6 text-sm font-semibold text-foreground shadow-sm transition-colors hover:border-[#1877F2]/50 sm:w-auto"
          >
            <span>Kuttawaala Page (80K+)</span>
            <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#1877F2]" />
          </a>
        </div>
      </section>

      {/* Active Groups Grid — 2-col on mobile */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3">
        {COMMUNITIES.map((item, idx) => (
          <a
            key={item.name}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`glass-tile gpu-card group flex flex-col justify-between rounded-2xl p-3.5 sm:rounded-3xl sm:p-6 ${
              idx === 2 ? "col-span-2 md:col-span-1" : ""
            }`}
          >
            <div>
              <div className="flex flex-col items-start justify-between gap-1.5 sm:flex-row sm:items-center">
                <span className="inline-flex items-center rounded-full border border-border/80 bg-muted/80 px-2.5 py-0.5 text-[10px] font-semibold">
                  {item.focus}
                </span>
                <span className="text-[11px] font-semibold text-emerald-700 sm:text-xs dark:text-emerald-400">
                  {item.size}
                </span>
              </div>
              <h2 className="mt-3 font-display text-sm font-bold leading-snug tracking-tight group-hover:text-emerald-700 sm:mt-4 sm:text-xl dark:group-hover:text-emerald-400">
                {item.name}
              </h2>
              <p className="mt-1.5 line-clamp-3 text-[11px] leading-relaxed text-muted-foreground sm:mt-2 sm:text-sm">
                {item.description}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 sm:mt-6 sm:gap-1.5 sm:text-sm dark:text-emerald-400">
              <Users className="size-3.5 sm:size-4" /> Visit <ExternalLink className="size-3" />
            </span>
          </a>
        ))}
      </div>

      {/* Kuttawaala Upcoming Events & Volunteer of the Month */}
      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <section className="glass-tile rounded-3xl p-7 text-center sm:p-10">
          <div className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Calendar className="size-6" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-bold tracking-tight">Upcoming Events</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            We are coordinating our next vaccination drives, street feeding programs, and adoption
            meetups across Dhaka and divisional cities.
          </p>
          <span className="mt-5 inline-flex min-h-10 items-center rounded-full border border-border bg-muted/70 px-5 text-xs font-semibold text-muted-foreground">
            Schedule Announcing Soon
          </span>
        </section>

        <section className="glass-tile rounded-3xl p-7 text-center sm:p-10">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-800 dark:text-amber-300">
            <Star className="size-3.5 fill-current" />
            Volunteer of the Month
          </div>
          <h2 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Meet Ruksath Hoqe
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Ruksath has been a dedicated member of our community, helping organize feeding drives
            and coordinate emergency street rescues across Dhaka.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <div className="rounded-2xl border border-border/80 bg-background/80 px-5 py-3 text-center">
              <span className="block font-display text-2xl font-bold">50+</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Rescues
              </span>
            </div>
            <div className="rounded-2xl border border-border/80 bg-background/80 px-5 py-3 text-center">
              <span className="block font-display text-2xl font-bold">3 yrs</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Service
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Care Guides Preview */}
      <section className="mt-12">
        <div className="mb-6 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Care Guides
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Practical guides on diet, health, and caring for Deshi dogs and cats.
            </p>
          </div>
          <Link
            href="/resources"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            All guides <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3">
          {CARE_RESOURCES.slice(0, 3).map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="glass-tile gpu-card group rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
            >
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-emerald-600/12 text-emerald-700 dark:text-emerald-400">
                <BookOpen className="size-4" />
              </span>
              <h3 className="mt-3 line-clamp-2 font-display text-sm font-bold group-hover:text-emerald-700 sm:text-base dark:group-hover:text-emerald-400">
                {guide.title}
              </h3>
              <p className="mt-1 text-[11px] text-muted-foreground">{guide.readTime}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Guidelines & Join Rescue Squad */}
      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <section className="glass-tile rounded-3xl p-6 sm:p-8">
          <h2 className="inline-flex items-center gap-2 font-display text-xl font-bold">
            <ShieldCheck className="size-5 text-emerald-600" /> Community &amp; Moderator Guidelines
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
            {GUIDELINES.map((g) => (
              <li key={g} className="flex gap-3">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-emerald-600" />
                <span>{g}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="glass-tile flex flex-col justify-between rounded-3xl border-emerald-500/25 bg-emerald-500/5 p-6 sm:p-8">
          <div>
            <HeartHandshake className="size-8 text-emerald-700 dark:text-emerald-400" />
            <h2 className="mt-4 font-display text-2xl font-bold tracking-tight">
              Join the Rescue Squad
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Help with emergency transport, short-term fostering, vet verification, photography, or
              community moderation in your district.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/volunteer"
              className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-700 px-6 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Become a Volunteer{" "}
              <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/donate"
              className="inline-flex min-h-11 items-center rounded-full border border-border bg-background/80 px-5 text-sm font-semibold text-foreground hover:bg-muted"
            >
              Support Rescue Funds
            </Link>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
