# Architecture Specification — PawNir v2

## Stack Overview
- **Framework**: Next.js 16 (App Router, `src/` directory, Turbopack dev)
- **Language**: TypeScript 5 (`strict: true`, `@/*` → `./src/*`)
- **UI**: React 19, Tailwind CSS v4 (`@tailwindcss/postcss`), Liquid Glass UI v4.0 (`onemorethink.dev`), self-hosted `next/font/google` (`Geist`, `Plus_Jakarta_Sans`, `Hind_Siliguri`, `display: "swap"`), mobile `.glass-tile gpu-card` for static surfaces
- **Backend**: Firebase (Auth, Cloud Firestore, Storage, Remote Config) + Next.js Route Handlers (`/api/*`); client Auth/Firestore SDK is lazy-loaded only when configured/needed
- **Hosting & Mobile**: **Cloudflare Workers** (`@opennextjs/cloudflare`, unlimited bandwidth, Dhaka/Singapore edge PoPs) + PWA manifest + `pawnir-shell-v2` service worker (stale-while-revalidate shell/assets) + Capacitor (`capacitor.config.json`) + TWA (`twa-manifest.json`, `.well-known/assetlinks.json`). See [`cloudflare-deploy-and-redirects.md`](cloudflare-deploy-and-redirects.md).

## Active & Target Route Map
| Route | Status | Purpose |
| :--- | :--- | :--- |
| `/` | Live (Static `○`) | 4-band editorial home, zero-WebGL `InstantSearch` (vets, shelters, adoptions, donors, guides), CSS `tabular-nums` stats, 6-card 2-col mobile bento, 120Hz slider, Kuttawaala-style footer, Volunteer spotlight; `?from=` welcome toast parsed client-side |
| `src/app/loading.tsx`, `src/app/error.tsx` | Live | Root route skeleton + recovery screen with 1-tap DLS `16358` call |
| `/dogs`, `/dogs/adopt`, `/dogs/report` | Live | Dog hub (formerly Kuttawaala), free adoption, emergency SOS |
| `/cats`, `/cats/adopt`, `/cats/report` | Live | Cat hub (formerly Catwaala), free adoption, emergency SOS |
| `/adopt`, `/adopt/[id]`, `/adoption-form` | Live | Unified dog & cat adoption hub (2-col mobile grid, favorites), `AdoptionApplyDialog`, dynamic OG image, printable agreement |
| `/api/adoptions`, `/api/adoptions/[id]/pdf` | Live | Zod-validated, rate-limited adoption submission + Cloudflare-safe `%PDF-1.4` agreement generator |
| `/lost-found` | Live | Live lost/found/injured feed (2-col mobile grid) synced with submitted reports, area alerts, and `Mark reunited` |
| `/report`, `/api/reports` | Live | 4-step SOS wizard (GPS, 5 MB photo-only no-video check, `GlassSlideToConfirm`), rate-limited `POST /api/reports`, live active listing |
| `/vets` | Live (Static `○`) | 145-clinic 64-district BD vet directory (`.glass-tile` 2-col mobile grid + 20-per-page load more), lazy Leaflet `VetMap`, lazy partner `BookingDialog`; `?q=`/`?emergency=` parsed client-side |
| `/api/vets/[id]/availability` | Live | Bearer-authenticated `GET` live slot availability for the 4 bookable partner clinics (`Asia/Dhaka`, today..+60 days) |
| `/api/bookings`, `/api/bookings/[id]` | Live | Bearer-authenticated `GET`/`POST` bookings and `PATCH` cancel; transactional `booking_slots` conflict guard |
| `/guides`, `/guides/[slug]` | Live | Unified Care Library preserving all 6 legacy slugs, `Article` + `BreadcrumbList` JSON-LD |
| `/about`, `/contact` | Live | Mission, Kuttawaala + Catwaala union, PetBhai partner, DLS `16358` |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image` | Live | Dynamic App Router SEO endpoints (`src/app/sitemap.ts`, `src/app/robots.ts`) + 1200×630 PNG OG card (`next/og`); root layout injects `Organization` + `WebSite` `SearchAction` JSON-LD |
| `/donors`, `/api/donors/request` | Live | Privacy-first blood donor registry (DEA 1.1 & A/B/AB, 2-col mobile grid), consent-mediated requests (zero raw phones) |
| `/fosters` | Live | **62 Google Maps shelters, foster homes & boarding across all 8 divisions**, category/division filters, lazy Leaflet `FosterMap`, favorites |
| `/memorial` | Live | Rainbow Bridge memorial wall (2-col mobile grid), sky lantern counter, tribute modal, lazy Three.js `LanternCanvas` |
| `/resources`, `/resources/[slug]`, `/faq`, `/quiz` | Live | Filterable Care Library (2-col mobile; `/resources/[slug]` canonicalizes to `/guides/[slug]`, `/resources/*` 301s to `/guides/*`), categorized `GlassAccordion` FAQ with `FAQPage` JSON-LD, dual-species Matchmaker Quiz |
| `/community`, `/volunteer`, `/api/volunteers`, `/donate` | Live | Unified FB community hub, Kuttawaala-style Rescue Squad volunteer page (centered hero + 2-col sticky `Why Volunteer?` & application form, role dropdown), transparent pledge coordination |
| `/login`, `/dashboard`, `/profile`, `/offline` | Live | PetBhai-style Firebase Google + email/password Sign-In (password reset, remember-me persistence), dynamic Profile Dashboard (`GlassCounter` pts, 6 badges, favorites, reports, 5 MB avatar check) + PWA offline card |
| `/admin`, `/api/admin/audit` | Live | Role-guarded moderation console (`robots: noindex`) + fail-closed Firebase Admin SDK audit logging |

## Legacy v1 Archive
The previous zero-dependency Node.js monolith (`server.js`, `public/app.js`, etc.) is preserved on git branch `legacy-node-v1` (commit `e1e9250`).
