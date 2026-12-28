import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, HeartHandshake, ShieldCheck, Users } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { GlassBadge } from "@/components/liquid-glass";

export const metadata: Metadata = {
  title: "Community Hub",
  description:
    "Connect with Bangladesh's largest unified dog and cat welfare communities — Kuttawaala (80K+ & 17K+) and Catwaala (450K+) — now united under PawNir.",
  alternates: { canonical: "https://pawnir.com/community" },
};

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
    focus: "Deshi Dogs & Advocacy",
    description:
      "Daily street dog welfare updates, anti-rabies vaccination awareness, rescue alerts, and happy adoption stories.",
    href: "https://www.facebook.com/kuttawaala",
  },
  {
    name: "Kuttawaala Adoption Group",
    size: "17K+ members",
    focus: "Dog Adoption & Rescue",
    description:
      "Dedicated community helping rescued Deshi puppies and dogs find safe, permanent homes across Bangladesh.",
    href: "https://www.facebook.com/groups/kuttawaala",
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
      <div className="mb-10 max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
          United Welfare Network
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          One Community for Every Paw
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Kuttawaala and Catwaala keep their active Facebook communities while uniting tools, 64-district vets, and rescue data here on PawNir.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3">
        {COMMUNITIES.map((item) => (
          <a
            key={item.name}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-tile gpu-card group flex flex-col justify-between rounded-2xl p-3.5 sm:rounded-3xl sm:p-6"
          >
            <div>
              <div className="flex flex-col items-start justify-between gap-1.5 sm:flex-row sm:items-center">
                <GlassBadge className="text-[10px]">{item.focus}</GlassBadge>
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

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <section className="gpu-card rounded-3xl border border-border/70 bg-card/80 p-6 sm:p-8">
          <h2 className="inline-flex items-center gap-2 font-display text-xl font-bold">
            <ShieldCheck className="size-5 text-emerald-600" /> Community & Moderator Guidelines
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

        <section className="gpu-card flex flex-col justify-between rounded-3xl border border-emerald-500/25 bg-emerald-500/5 p-6 sm:p-8">
          <div>
            <HeartHandshake className="size-8 text-emerald-700 dark:text-emerald-400" />
            <h2 className="mt-4 font-display text-2xl font-bold tracking-tight">
              Join the Rescue Squad
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Help with emergency transport, short-term fostering, vet verification, photography, or community moderation in your district.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/volunteer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-700 px-6 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Sign up as a volunteer <ArrowRight className="size-4" />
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
