# `src/app/` — Scoped Agent Router (Layer 2)

App Router pages, layouts, metadata, Edge security headers (`next.config.ts`), and server-side API route handlers (`/api/*`).

## Rules
- Default to Server Components; mark interactive wrappers `"use client"`.
- Use `buildPageMetadata`, `buildBreadcrumbJsonLd`, and `buildCollectionPageJsonLd` from `src/lib/seo.ts` for every public route so canonicals, Open Graph, Twitter cards (`opengraph-image.tsx`), and structured JSON-LD stay aligned with `https://pawnir.com` (keep `public/llms.txt` and `src/app/sitemap.ts` in sync).
- Any new external image/API origin must be added to `next.config.ts` CSP and `images.remotePatterns`.
- Route handlers under `src/app/api/*` must verify Firebase ID tokens via Admin SDK, validate input with Zod, and never expose `FIREBASE_ADMIN_*` to the client.

Deep spec: [`../../docs/context/architecture.md`](../../docs/context/architecture.md)
