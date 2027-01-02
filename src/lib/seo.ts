import type { Metadata } from "next";

export const SITE_URL = "https://pawnir.com";
export const SITE_NAME = "PawNir";

/**
 * Shared social-preview descriptors so route-level `openGraph` / `twitter`
 * metadata objects always keep the generated 1200×630 PNG card.
 */
export const SITE_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "PawNir — Bangladesh's unified animal safety, rescue and veterinary care network",
  type: "image/png" as const,
};

export const SITE_TWITTER_IMAGE = {
  url: "/opengraph-image",
  alt: "PawNir — Bangladesh's unified animal safety, rescue and veterinary care network",
};

export interface PageMetadataOptions {
  title: string;
  description: string;
  /** Route path starting with `/` (e.g. `"/vets"` or `""` for homepage). */
  path: string;
  keywords?: string[];
  ogType?: "website" | "article";
  /** Optional explicit OG title (defaults to `${title} | PawNir`, or `title` on homepage). */
  ogTitle?: string;
}

/**
 * Builds consistent, canonicalized Next.js metadata with Open Graph + Twitter cards
 * for every public PawNir route.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  ogType = "website",
  ogTitle,
}: PageMetadataOptions): Metadata {
  const normalizedPath = path === "/" ? "" : path;
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;
  const socialTitle = ogTitle ?? (normalizedPath ? `${title} | ${SITE_NAME}` : title);

  return {
    title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: ogType,
      locale: "en_BD",
      url: canonicalUrl,
      siteName: SITE_NAME,
      title: socialTitle,
      description,
      images: [SITE_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [SITE_TWITTER_IMAGE],
    },
  };
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

/**
 * Generates schema.org `BreadcrumbList` JSON-LD anchored at https://pawnir.com.
 */
export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      ...items.map((crumb, idx) => ({
        "@type": "ListItem",
        position: idx + 2,
        name: crumb.name,
        item: `${SITE_URL}${crumb.path === "/" ? "" : crumb.path}`,
      })),
    ],
  };
}

export interface CollectionItem {
  name: string;
  url: string;
  description?: string;
}

/**
 * Generates schema.org `CollectionPage` + optional `ItemList` JSON-LD for directory and hub routes.
 */
export function buildCollectionPageJsonLd({
  name,
  description,
  path,
  items,
}: {
  name: string;
  description: string;
  path: string;
  items?: CollectionItem[];
}): Record<string, unknown> {
  const url = `${SITE_URL}${path === "/" ? "" : path}`;
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    ...(items && items.length > 0
      ? {
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: items.length,
            itemListElement: items.map((item, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              name: item.name,
              url: item.url.startsWith("http") ? item.url : `${SITE_URL}${item.url}`,
              ...(item.description ? { description: item.description } : {}),
            })),
          },
        }
      : {}),
  };
}

