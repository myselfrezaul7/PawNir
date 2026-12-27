# Architecture Specification — PawNir v2

## Stack Overview
- **Framework**: Next.js 16 (App Router, `src/` directory, Turbopack dev)
- **Language**: TypeScript 5 (`strict: true`, `@/*` → `./src/*`)
- **UI**: React 19, Tailwind CSS v4 (`@tailwindcss/postcss`), Liquid Glass UI v4.0 (`onemorethink.dev`)
- **Backend**: Firebase (Auth, Cloud Firestore, Storage, Remote Config) + Next.js Route Handlers (`/api/*`)
- **Hosting & Mobile**: Vercel Edge + PWA manifest + Capacitor (`capacitor.config.json`) + TWA (`twa-manifest.json`, `.well-known/assetlinks.json`)

## Target Route Map
| Route | Purpose | Phase |
| :--- | :--- | :--- |
| `/` | Flagship editorial home, multi-layer `GlassSearch`, live pulse, Happy Tails | Phase 0 / 2 |
| `/vets` | Merged 64-district BD vet directory, Leaflet map, slot-safe booking (`/find-vet` → 301 `/vets`) | Phase 3 |
| `/adopt`, `/adopt/[id]`, `/adoption-form` | Unified dog & cat adoption hub, dynamic OG card, printable & PDF agreement | Phase 4 |
| `/lost-found`, `/report` | Live lost/found feed, sightings, area alerts, 4-step emergency wizard | Phase 4 |
| `/donors` | Cat (`A/B/AB`) & dog (`DEA 1.1-/+`) blood donor registry & consent requests | Phase 5 |
| `/fosters` | Verified foster/shelter map, capacity tags & operator-verified reviews | Phase 5 |
| `/memorial` | Rainbow Bridge Memorial Sanctuary (dogs + cats, lazy Three.js lanterns) | Phase 5 |
| `/resources`, `/resources/[slug]` | Unified Care Library (all Kuttawaala & Catwaala guides) | Phase 5 |
| `/faq`, `/quiz` | Categorized FAQ (`GlassAccordion`) & dual-species matchmaker quiz | Phase 5 |
| `/community`, `/volunteer`, `/donate` | FB community spotlights, volunteer squad, transparent rescue funds | Phase 5 |
| `/dashboard`, `/profile` | Authenticated pet owner portal, bookings, alerts, donor status | Phase 5 |
| `/admin/*` | Role-guarded unified moderation & operations console with audit logs | Phase 6 |

## Legacy v1 Archive
The previous zero-dependency Node.js monolith (`server.js`, `public/app.js`, etc.) is preserved on git branch `legacy-node-v1` (commit `e1e9250`).
