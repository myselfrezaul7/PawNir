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
| `/` | Live | Calm 4-band editorial home, `GlassSearch`, 4-card `.gpu-card` bento, 120Hz `BeforeAfterSlider`, 4-col footer, desktop-only `EmergencyFAB`, merge banner |
| `/dogs`, `/dogs/adopt`, `/dogs/report` | Live | Dog hub (formerly Kuttawaala), free adoption, emergency SOS |
| `/cats`, `/cats/adopt`, `/cats/report` | Live | Cat hub (formerly Catwaala), free adoption, emergency SOS |
| `/adopt`, `/adopt/[id]`, `/adoption-form` | Live | Unified dog & cat adoption hub, `AdoptionApplyDialog`, dynamic `opengraph-image.tsx`, printable agreement |
| `/api/adoptions`, `/api/adoptions/[id]/pdf` | Live | Zod-validated, rate-limited adoption submission + Cloudflare-safe `%PDF-1.4` agreement generator |
| `/lost-found` | Live | Live lost/found/injured feed with area/species/type filters, sightings count, area alerts, and `Mark reunited` |
| `/report` | Live | 4-step guided emergency wizard (`Situation → Location` w/ lazy Leaflet `LocationPicker` → `Details → Confirm` w/ `GlassSlideToConfirm`) |
| `/vets` | Live | 145-clinic 64-district BD vet directory, division/type/24-7 filters, DLS `16358`, lazy Leaflet `VetMap`, partner `BookingDialog` |
| `/api/vets/[id]/availability` | Live | Bearer-authenticated `GET` live slot availability for the 4 bookable partner clinics (`Asia/Dhaka`, today..+60 days) |
| `/api/bookings`, `/api/bookings/[id]` | Live | Bearer-authenticated `GET`/`POST` bookings and `PATCH` cancel; transactional `booking_slots` conflict guard |
| `/guides`, `/guides/[slug]` | Live | Unified Care Library preserving all 6 legacy slugs |
| `/about`, `/contact` | Live | Mission, Kuttawaala + Catwaala union, PetBhai partner, DLS `16358` |
| `/sitemap.xml`, `/robots.txt` | Live | Dynamic App Router SEO endpoints (`src/app/sitemap.ts`, `src/app/robots.ts`) |
| `/donors`, `/fosters`, `/memorial`, `/admin/*` | Queued | Remaining welfare modules & role-guarded moderation console |

## Legacy v1 Archive
The previous zero-dependency Node.js monolith (`server.js`, `public/app.js`, etc.) is preserved on git branch `legacy-node-v1` (commit `e1e9250`).
