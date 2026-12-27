import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Phone } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { GlassCard } from "@/components/liquid-glass";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";
import { CARE_RESOURCES } from "@/data/resources";

const GUIDE_BODY: Record<string, string[]> = {
  "new-dog-checklist": [
    "Prepare a safe, quiet corner with fresh water and washable bedding before bringing your Deshi dog or puppy home.",
    "Schedule a first vet checkup within 48 hours for deworming, rabies vaccine planning, and 7-in-1 immunization.",
    "Keep toxic foods strictly out of reach: chocolate, grapes/raisins, onions, garlic, xylitol, and cooked splintering bones.",
    "Establish a consistent outdoor potty routine and gentle positive reinforcement — Deshi dogs learn rapidly with kindness.",
  ],
  "desi-dog-diet-guide": [
    "Plain boiled chicken, boneless fish, rice, pumpkin, and small amounts of boiled egg are healthy staples for Deshi dogs in Bangladesh.",
    "Avoid heavily spiced human curries, excess oil, raw onions, garlic, milk in large quantities, and sugary biscuits.",
    "Always provide clean, room-temperature drinking water — especially during Dhaka's hot summer months.",
    "Transition gradually over 7 days when introducing any new kibble or home-cooked recipe.",
  ],
  "emergency-vet-list": [
    "In an immediate emergency anywhere in Bangladesh, dial the official DLS toll-free veterinary helpline: 16358.",
    "Visit PawNir's 64-district directory (/vets) and toggle '24/7 & Emergency Only' to locate open hospitals near you.",
    "Key teaching hospitals include CVASU (Chattogram & Purbachal), BAU (Mymensingh), SAU (Dhaka & Sylhet), HSTU (Dinajpur), RU, and PSTU.",
  ],
  "new-kitten-checklist": [
    "Net every window and balcony before bringing a rescued cat or kitten home — high-rise falls are the #1 preventable accident in Dhaka.",
    "Set up a litter box away from food and water bowls, plus clean water and age-appropriate wet/dry food.",
    "For newborn orphan kittens, keep them warm and use kitten milk replacer (KMR) — never regular cow's milk.",
    "Book a vet visit for deworming, Tricat (FVRCP) vaccination, rabies shot, and spay/neuter planning.",
  ],
  "cat-nutrition-guide": [
    "Cats are obligate carnivores — prioritize high-protein moisture-rich food (boiled boneless fish/chicken or trusted complete cat food).",
    "Never feed cow's milk, chocolate, onions, garlic, grapes, raw dough, caffeinated drinks, or heavily salted/spiced curries.",
    "Place fresh water bowls away from litter trays; consider a quiet ceramic bowl to encourage hydration.",
  ],
  "local-vet-directory": [
    "PawNir merges Kuttawaala's and Catwaala's verified directories into 145 unique clinics covering all 64 districts and 8 divisions.",
    "Every listing uses verified numbers or the official DLS national helpline 16358 — zero fake or sequential placeholder numbers.",
    "Use the division pills and 24/7 toggle on /vets to call or open Google Maps directions in one tap.",
  ],
};

export function generateStaticParams() {
  return CARE_RESOURCES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = CARE_RESOURCES.find((g) => g.slug === slug);
  if (!guide) {
    return { title: "Guide Not Found" };
  }
  return {
    title: guide.title,
    description: guide.summary,
    alternates: { canonical: `https://pawnir.com/guides/${guide.slug}` },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = CARE_RESOURCES.find((g) => g.slug === slug);
  if (!guide) notFound();

  const tips = GUIDE_BODY[guide.slug] ?? [guide.summary];

  return (
    <PageShell>
      <Link
        href="/guides"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to Care Guides
      </Link>

      <article className="mt-6 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {guide.category} · {guide.readTime} · From {guide.legacySource}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          {guide.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">{guide.summary}</p>

        <GlassCard className="mt-8 space-y-4 rounded-3xl border border-border/70 p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold">Essential Takeaways</h2>
          <ul className="space-y-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {tips.map((tip) => (
              <li key={tip} className="flex gap-3">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-emerald-600" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </GlassCard>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <GlassLinkButton
            href="/vets"
            material="tinted"
            className="min-h-11 justify-center bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600"
          >
            Find a Verified Vet
          </GlassLinkButton>
          <GlassLinkButton href="tel:16358" className="min-h-11 justify-center">
            <Phone className="size-4" /> DLS Helpline 16358
          </GlassLinkButton>
        </div>
      </article>
    </PageShell>
  );
}
