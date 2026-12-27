# Architecture Specification — PawNir v2

## Stack Overview
- **Framework**: Next.js 16 (App Router, `src/` directory, Turbopack dev)
- **Language**: TypeScript 5 (`strict: true`, `@/*` → `./src/*`)
- **UI**: React 19, Tailwind CSS v4 (`@tailwindcss/postcss`), Liquid Glass UI v4.0 (`onemorethink.dev`)
- **Backend**: Firebase (Auth, Cloud Firestore, Storage, Remote Config) + Next.js Route Handlers (`/api/*`)
- **Hosting & Mobile**: **Cloudflare Workers** (`@opennextjs/cloudflare`, unlimited bandwidth, Dhaka/Singapore edge PoPs) + PWA manifest + Capacitor (`capacitor.config.json`) + TWA (`twa-manifest.json`, `.well-known/assetlinks.json`). See [`cloudflare-deploy-and-redirects.md`](cloudflare-deploy-and-redirects.md).

## Active & Target Route Map
| Route | Status | Purpose |
| :--- | :--- | :--- |
| `/` | Live | Flagship editorial home, live Firestore pulse snapshot, multi-layer `GlassSearch`, unified Happy Tails + `BeforeAfterSlider`, `PromoPetBhai`, `SponsorAdBanner`, `EmergencyFAB`, merge banner |
| `/dogs`, `/dogs/adopt`, `/dogs/report` | Live | Dog hub (formerly Kuttawaala), free adoption, emergency SOS |
| `/cats`, `/cats/adopt`, `/cats/report` | Live | Cat hub (formerly Catwaala), free adoption, emergency SOS |
| `/report` | Live (Phase 2 triage) | Emergency species triage + `?species=dog|cat` redirects; full 4-step wizard lands in Phase 4 (`P4-04`) |
| `/vets` | Live | 145-clinic 64-district BD vet directory, division/type/24-7 filters, DLS `16358`, `?q=` / `?emergency=1` deep links, vets `SponsorAdBanner`, lazy Leaflet `VetMap` List/Map toggle with marker clusters, partner `BookingDialog` (`GlassDateReel` + `GlassSlideToConfirm`) |
| `/api/vets/[id]/availability` | Live | Bearer-authenticated `GET` live slot availability for the 4 bookable partner clinics (`Asia/Dhaka`, today..+60 days) |
| `/api/bookings`, `/api/bookings/[id]` | Live | Bearer-authenticated `GET`/`POST` bookings and `PATCH` cancel; Admin SDK token verification, Zod + rate limits, transactional `booking_slots` conflict guard via `BookingService` |
| `/guides`, `/guides/[slug]` | Live | Unified Care Library preserving all 6 legacy slugs |
| `/about`, `/contact` | Live | Mission, Kuttawaala + Catwaala union, PetBhai partner, DLS `16358` |
| `/sitemap.xml`, `/robots.txt` | Live | Dynamic App Router SEO endpoints (`src/app/sitemap.ts`, `src/app/robots.ts`) |
| `/donors`, `/fosters`, `/memorial`, `/admin/*` | Queued | Phase 5–6 expanded interactive modules & moderation console |

## Legacy v1 Archive
The previous zero-dependency Node.js monolith (`server.js`, `public/app.js`, etc.) is preserved on git branch `legacy-node-v1` (commit `e1e9250`).
