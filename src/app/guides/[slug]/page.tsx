import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Phone } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { GuideInteractiveClient } from "@/components/guides/GuideInteractiveClient";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";
import { CARE_RESOURCES } from "@/data/resources";
import { GUIDE_DETAILS } from "@/data/guide-content";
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
  const guide = CARE_RESOURCES.find((g) => g.slug === slug);
  if (!guide) {
    return { title: "Guide Not Found" };
  }
  const canonical = `https://pawnir.com/guides/${guide.slug}`;
  return {
    title: guide.title,
    description: guide.summary,
    alternates: { canonical },
    openGraph: {
      title: `${guide.title} | PawNir Care Guides`,
      description: guide.summary,
      url: canonical,
      type: "article",
      images: [SITE_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${guide.title} | PawNir Care Guides`,
      description: guide.summary,
      images: [SITE_TWITTER_IMAGE],
    },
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

  const detail = GUIDE_DETAILS[guide.slug] ?? {
    intro: guide.summary,
    takeaways: [guide.summary],
    localTip: "Call the official DLS national veterinary helpline 16358 for district guidance.",
  };
  const canonical = `https://pawnir.com/guides/${guide.slug}`;

  const articleJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.summary,
    articleSection: guide.category,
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
    keywords: [guide.title, guide.category, guide.species, "Bangladesh", "pet care"].join(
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
        name: guide.title,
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
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to Care Guides
      </Link>

      <article className="mt-4 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {guide.category} · {guide.readTime} · From{" "}
          {guide.legacySource === "kuttawaala"
            ? "Kuttawaala"
            : guide.legacySource === "catwaala"
              ? "Catwaala"
              : "PawNir"}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          {guide.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">{guide.summary}</p>

        <GuideInteractiveClient
          slug={guide.slug}
          title={guide.title}
          summary={guide.summary}
          detail={detail}
        />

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
