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
