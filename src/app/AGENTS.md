# `src/app/` — Scoped Agent Router (Layer 2)

App Router pages, layouts, metadata, Edge security headers (`next.config.ts`), and server-side API route handlers (`/api/*`).

## Rules
- Default to Server Components; mark interactive wrappers `"use client"`.
- Keep metadata, dynamic OG cards (`opengraph-image.tsx`), and canonical URLs aligned with `NEXT_PUBLIC_SITE_URL` (`https://pawnir.com`).
- Any new external image/API origin must be added to `next.config.ts` CSP and `images.remotePatterns`.
- Route handlers under `src/app/api/*` must verify Firebase ID tokens via Admin SDK, validate input with Zod, and never expose `FIREBASE_ADMIN_*` to the client.

Deep spec: [`../../docs/context/architecture.md`](../../docs/context/architecture.md)
