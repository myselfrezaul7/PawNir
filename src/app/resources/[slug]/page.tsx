import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Phone } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";
import { CARE_RESOURCES } from "@/data/resources";
import { GUIDE_BODY } from "@/data/guide-content";
import { SITE_OG_IMAGE, SITE_TWITTER_IMAGE } from "@/lib/seo";

export function generateStaticParams() {
  return CARE_RESOURCES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const resource = CARE_RESOURCES.find((g) => g.slug === slug);
  if (!resource) {
    return { title: "Resource Not Found" };
  }
  const canonical = `https://pawnir.com/guides/${resource.slug}`;
  return {
    title: resource.title,
    description: resource.summary,
    alternates: { canonical },
    openGraph: {
      title: `${resource.title} | PawNir Care Guides`,
      description: resource.summary,
      url: canonical,
      type: "article",
      images: [SITE_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${resource.title} | PawNir Care Guides`,
      description: resource.summary,
      images: [SITE_TWITTER_IMAGE],
    },
  };
}

export default async function ResourceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const resource = CARE_RESOURCES.find((g) => g.slug === slug);
  if (!resource) notFound();

  const tips = GUIDE_BODY[resource.slug] ?? [resource.summary];
  const canonical = `https://pawnir.com/guides/${resource.slug}`;

  const articleJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: resource.title,
    description: resource.summary,
    articleSection: resource.category,
    inLanguage: "en",
    image: ["https://pawnir.com/opengraph-image"],
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonical,
    },
    author: {
      "@type": "Organization",
      name: "PawNir",
      url: "https://pawnir.com",
    },
    publisher: {
      "@type": "Organization",
      name: "PawNir",
      url: "https://pawnir.com",
      logo: {
        "@type": "ImageObject",
        url: "https://pawnir.com/pawnir-logo.webp",
      },
    },
    keywords: [resource.title, resource.category, resource.species, "Bangladesh", "pet care"].join(
      ", ",
    ),
  };

  const breadcrumbJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://pawnir.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Care Guides",
        item: "https://pawnir.com/guides",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: resource.title,
        item: canonical,
      },
    ],
  };

  return (
    <PageShell>
      <JsonLd data={articleJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <Link
        href="/guides"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to Care Guides
      </Link>

      <article className="mt-6 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {resource.category} · {resource.readTime} · From {resource.legacySource}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          {resource.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">{resource.summary}</p>

        <div className="glass-tile gpu-card mt-8 space-y-4 rounded-3xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold">Essential Takeaways</h2>
          <ul className="space-y-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {tips.map((tip) => (
              <li key={tip} className="flex gap-3">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-emerald-600" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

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
