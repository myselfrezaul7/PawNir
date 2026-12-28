import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Phone } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { GlassCard } from "@/components/liquid-glass";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";
import { CARE_RESOURCES } from "@/data/resources";
import { GUIDE_BODY } from "@/data/guide-content";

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
