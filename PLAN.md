# PawNir v2 — Master Execution Roadmap (`PLAN.md`)

Single source of truth for building **PawNir** (`pawnir.com`) into Bangladesh's unified animal safety, veterinary care, rescue, adoption, blood donor, and foster platform—consolidating **Kuttawaala** and **Catwaala** with zero data or SEO loss.

> **How to use (any platform / any agent):** Read [`AGENTS.md`](AGENTS.md) first, pick the next `[ ]` task below, load only its linked Layer 2/3/4 file, complete it, run `pnpm verify`, and flip `[ ]` → `[x]`.

---

## Phase 0 — Environment, Hygiene, Scaffold & Multi-Agent OS

- [x] **`P0-01`**: Create `legacy-node-v1` backup branch at commit `e1e9250` and feature branch `feat/pawnir-v2-foundation`.
- [x] **`P0-02`**: Remove all unrelated legacy analytics (`data/*report*.json`, `src/analytics.js`, etc.) and personal CV files (`output/`, `tools/`), plus replaced vanilla Node monolith files. Preserve all PawNir domain JSON seeds, logos, favicons, hero vector art, and Android configs.
- [x] **`P0-03`**: Scaffold **Next.js 16 + React 19 + Tailwind CSS v4 + TypeScript (strict) + `pnpm`** with CSP headers (`next.config.ts`), clean `.env.example`, and `README.md`.
- [x] **`P0-04`**: Install **Liquid Glass UI v4.0** verbatim (`src/components/liquid-glass/` — 42 files) via `shadcn@4.24.1` registry.
- [x] **`P0-05`**: Build editorial flagship foundation homepage (`src/app/page.tsx`, `src/components/home/FlagshipFoundation.tsx`) verifying `GlassSearch`, `GlassTabs`, `GlassCard`, `GlassButton`, `GlassButtonGroup`, `GlassBadge`, `GlassAccordion`, `GlassToaster`, Light/Dark theme toggle, and `?from=kuttawaala|catwaala` welcome toast.
- [x] **`P0-06`**: Author 5-layer cross-platform context system (`AGENTS.md`, `PLAN.md`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`, `.cursor/rules/*`, `src/*/AGENTS.md`, `docs/context/*`, `.agents/skills/*`, `scripts/verify-context.mjs`, `.githooks/pre-commit`, `.github/workflows/ci.yml`).
- [x] **`P0-07`**: Configure repeatable environment setup (`.agents/environment.json` + project `/home/antigravity/env-setup.sh`) and verify idempotency.

---

## Phase 1 — Unified Data, Deduplicated 64-District Vets, i18n & Security

- [x] **`P1-01`**: Create `scripts/merge-vets.mjs` to merge & deduplicate `kuttawaala` (`118` clinics) + `catwaala` (`101` clinics) + `data/portal_vets.json` (`4` bookable) into `src/data/vets.ts` (**145 unique verified centers across all 64 districts & 8 divisions**, 22 emergency centers, DLS `16358` flagged via `usesHelpline: true`).
- [x] **`P1-02`**: Port PawNir JSON seed data + Kuttawaala & Catwaala datasets into typed `src/data/*` modules (`animals.ts`, `donors.ts`, `fosters.ts`, `lost-reports.ts`, `resources.ts`, `community.ts`) with `legacySource` tags.
- [x] **`P1-03`**: Build unified bilingual EN/BN dictionary (`src/i18n/en.ts`, `src/i18n/bn.ts`) and `src/contexts/LanguageContext.tsx` with instant toggle and `localStorage` persistence.
- [x] **`P1-04`**: Set up safe lazy Firebase SDK (`src/lib/firebase.ts`), Zod schemas & sanitizers (`src/lib/validation.ts`), rate limiter (`src/lib/rate-limit.ts`), and `AuditService` (`src/services/AuditService.ts`).
- [x] **`P1-05`**: Author default-deny `firestore.rules` & `storage.rules` covering all unified collections (`vets`, `animals`, `adoptions`, `bookings`, `blood_donors`, `donor_requests`, `fosters`, `foster_reviews`, `reports`, `alert_subscriptions`, `memorials`, `volunteers`, `donations`, `users`, `site_config`, `admin_audit_logs`). Audited with `firebase-rules-auditor`.

---

## Phase 2 — Flagship Navigation Shell, Consolidation Routes, SEO & Cloudflare

- [x] **`P2-01`**: Build persistent `SiteHeader` (dual-theme PawNir logo, nav links to `/dogs`, `/cats`, `/vets`, `/guides`, `/about`, `/contact`, EN/BN toggle, theme switch, DLS `16358`), `SiteFooter`, `PageShell`, zero-CLS `MergeAnnouncementBanner`, and floating mobile `GlassTabBar` bottom navigation (`MobileBottomNav.tsx`).
- [x] **`P2-01b`**: Configure **Cloudflare Workers** hosting (`@opennextjs/cloudflare`, `wrangler.jsonc`, `open-next.config.ts`, `pnpm preview:cf`, `pnpm deploy:cf`) and validated `vercel.json` (45 loop-free host-based 301 redirect rules).
- [x] **`P2-01c`**: Ship dedicated top-level routes (`/dogs`, `/dogs/adopt`, `/dogs/report`, `/cats`, `/cats/adopt`, `/cats/report`, `/guides`, `/guides/[slug]` preserving all 6 legacy slugs, `/about`, `/contact`), explicit `https://pawnir.com` canonicals on every page, and dynamic `src/app/sitemap.ts` + `src/app/robots.ts` (static `public/sitemap.xml` & `public/robots.txt` removed).
- [x] **`P2-02`**: Upgrade `Home` (`/`) with live Firestore pulse counters (`Happening right now on PawNir`), Hero with rescued Deshi puppy & kitten artwork, multi-layer `GlassSearch` wired to real data, species switcher, and PetBhai partner banner (`PromoPetBhai.tsx`).
- [x] **`P2-03`**: Port and unify `SuccessStories` + interactive `BeforeAfterSlider` combining Kuttawaala (Mimi/Billu/Motu/Lalu/Tomi/Sheru/Chintu/Shonai) and Catwaala (Rani/Babu/Mochi/Simba/Mishti) happy tails.
- [x] **`P2-04`**: Port `SponsorAdBanner` & `EmergencyFAB` (quick call `16358` / jump to `/report`).

- [x] **`P2-05`**: **Editorial Luxury Homepage, 4-Column Footer & 120Hz/VRR Upgrade**: Purged all public `"Phase X"` / `"Build Roadmap"` / `"v2.0"` labels, compacted `/` into 4 airy bands (`Hero → 4-Card Bento → 120Hz Slider & 3 Happy Tails → Partner & FAQ`), upgraded `SiteFooter` to a 4-column architectural footer, moved `EmergencyFAB` to desktop-only, added `.cv-auto` + `.gpu-card` + `--ease-fluid` (`globals.css`), and upgraded `BeforeAfterSlider` to RAF-throttled CSS-variable drag with zero React re-renders.

---

## Phase 3 — Unified 64-District Vet Directory & Booking (`/vets`)

- [x] **`P3-01`**: Build `/vets` (`VetDirectoryClient.tsx`) with **145 unique clinics across 64 districts**, 8-division filters, clinic type selector, 24/7 Emergency toggle, instant search, DLS `16358` banner, and one-tap Copy/Call/Map actions.
- [x] **`P3-02`**: Add lazy-loaded Leaflet map view (toggle List / Map) with clustered markers across Bangladesh.
- [x] **`P3-03`**: Migrate PawNir's slot-safe vet appointment booking (`/api/bookings` + `GlassDateReel` + `GlassSlideToConfirm` + `Asia/Dhaka` conflict check) for partner clinics.

---

## Phase 4 — Unified Adoption Hub & Live Lost/Found Rescue (`/adopt`, `/lost-found`, `/report`)

- [x] **`P4-01`**: Build `/adopt` (`AdoptHubClient.tsx`), `/adopt/[id]` (detail page + `AdoptionApplyDialog` + dynamic `opengraph-image.tsx`), printable agreement (`/adoption-form`), and Kuttawaala (`17K+`) / Catwaala (`450K+`) Facebook community bridges.
- [x] **`P4-02`**: Ship Zod-validated `POST /api/adoptions` (rate-limited) and Cloudflare-safe self-contained `%PDF-1.4` generator (`GET /api/adoptions/[id]/pdf`).
- [x] **`P4-03`**: Build `/lost-found` (`LostFoundClient.tsx`) live feed with area/species/type filters, sightings count, area alert subscription dialog, and `Mark reunited` action.
- [x] **`P4-04`**: Upgrade `/report` (`ReportWizardClient.tsx`) to the full 4-step guided emergency wizard (`Situation → Location` with lazy Leaflet `LocationPicker` → `Details → Confirm` with `GlassSlideToConfirm`).

---

## Phase 5 — PawNir Crown Jewels & Consolidated Welfare Modules

- [x] **`P5-01`**: Build `/donors` (Blood Donor Registry) with feline (`A/B/AB`) & canine (`DEA 1.1-/+`) compatibility engine, donor registration, and privacy-safe `GlassSlideToConfirm` connection requests (zero exposed raw phones, `POST /api/donors/request`).
- [x] **`P5-02`**: Build `/fosters` (Verified Foster & Shelter Network) with capacity/species tags, verified badges, published review snippets, map links, and foster inquiry modal.
- [x] **`P5-03`**: Build `/memorial` (Rainbow Bridge Memorial Wall) unifying dog & cat tributes, sky lantern counter, tribute modal, and lazy-loaded Three.js `LanternCanvas` with `prefers-reduced-motion` fallback.
- [x] **`P5-04`**: Build `/resources` & `/resources/[slug]` (Care Library merging all 6 dog & cat guides via shared `src/data/guide-content.ts`), `/faq` (categorized `GlassAccordion`), and `/quiz` (dual-species Companion Matchmaker).
- [x] **`P5-05`**: Build `/community` (unified hub spotlighting both FB communities & guidelines), `/volunteer` (`POST /api/volunteers`), `/donate` (transparent Dog / Cat / General Rescue pledge coordination), and authenticated `/dashboard` + `/profile`.

---

## Phase 6 — Unified Admin, Mobile/PWA Parity & Legacy Domain Sunset

- [x] **`P6-01`**: Build role-guarded `/admin` console (overview, vets, animals, donors, fosters, reports, audit logs) writing every action through `AuditService` and fail-closed `POST /api/admin/audit`.
- [x] **`P6-02`**: Update PWA manifest shortcuts to live routes, add `/offline` emergency fallback + `public/sw.js` + `PwaRegister`, and verify Capacitor (`capacitor.config.json`) & TWA (`twa-manifest.json` + `.well-known/assetlinks.json`).
- [x] **`P6-03`**: Update `SiteFooter`, `MobileBottomNav`, `sitemap.ts`, `robots.ts`, fix desktop `GlassTabs` scrollbar wrapper, and verify contrast/reduced-motion/build.
- [ ] **`P6-04`**: *(External DNS/hosting action)* Deploy soft-launch cross-banner on `kuttawaala.com` and `catwaala.com`, then activate **permanent `301` Edge redirects** (`vercel.json` / Cloudflare rules ready in repo; see `docs/context/consolidation-and-data.md`).
- [ ] **`P6-05`**: *(External account action)* Submit Google Search Console Change of Address for both domains, update Facebook Page/Group bios (`80K+`, `17K+`, `450K+`) to `pawnir.com`, and archive legacy repos read-only.
