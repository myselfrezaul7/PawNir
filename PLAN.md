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

- [ ] **`P1-01`**: Create `scripts/merge-vets.mjs` to merge & deduplicate `kuttawaala` (`118` clinics) + `catwaala` (`101` clinics) + `data/portal_vets.json` into `src/data/vets.ts` (~135+ unique verified centers across all 64 districts & 8 divisions). **Done when:** zero duplicate IDs/phones, every clinic has valid division/district, DLS `16358` flagged via `usesHelpline: true`.
- [ ] **`P1-02`**: Port PawNir JSON seed data (`adoption_listings.json`, `donors.json`, `fosters.json`, `lost_reports.json`, `reviews.json`) + Kuttawaala (`dogs.ts`, `resources.ts`, `quiz.ts`, `adSlots.ts`) + Catwaala (`cats.ts`, `memorials.ts`, `posts.ts`, `resources.ts`, `quiz.ts`) into typed `src/data/*` modules with `legacySource: "kuttawaala" | "catwaala" | "pawnir"`.
- [ ] **`P1-03`**: Build unified bilingual EN/BN dictionary (`src/i18n/en.ts`, `src/i18n/bn.ts`) and `src/contexts/LanguageContext.tsx`. **Done when:** instant toggle switches UI copy without reload and persists preference.
- [ ] **`P1-04`**: Set up Firebase client/admin SDKs (`src/lib/firebase.ts`, `src/lib/firebase-admin.ts`), Zod schemas (`src/lib/validation.ts`), rate limiter (`src/lib/rate-limit.ts`), and `AuditService` (`src/services/AuditService.ts`).
- [ ] **`P1-05`**: Author default-deny `firestore.rules` & `storage.rules` covering all unified collections (`vets`, `animals`, `adoptions`, `bookings`, `blood_donors`, `donor_requests`, `fosters`, `foster_reviews`, `reports`, `alert_subscriptions`, `memorials`, `volunteers`, `donations`, `users`, `site_config`, `admin_audit_logs`). **Done when:** security audit scores >= 4/5 before deploying.

---

## Phase 2 — Flagship Navigation Shell & Editorial Homepage

- [ ] **`P2-01`**: Build persistent `SiteHeader` (dual-theme PawNir logo, nav links, `⌘K` search trigger, EN/BN toggle, theme switch, auth button) and floating mobile `GlassTabBar` bottom navigation.
- [ ] **`P2-02`**: Upgrade `Home` (`/`) with live Firestore pulse counters (`Happening right now on PawNir`), Hero with rescued Deshi puppy & kitten artwork, multi-layer `GlassSearch` wired to real data, species switcher, and PetBhai partner banner (`PromoPetBhai.tsx`).
- [ ] **`P2-03`**: Port and unify `SuccessStories` + interactive `BeforeAfterSlider` combining Kuttawaala (Mimi/Billu/Motu/Lalu/Tomi/Sheru/Chintu/Shonai) and Catwaala (Rani/Babu/Mochi/Simba/Mishti) happy tails.
- [ ] **`P2-04`**: Port `SponsorAdBanner` & `EmergencyFAB` (quick call `16358` / jump to `/report`).

---

## Phase 3 — Unified 64-District Vet Directory & Booking (`/vets`)

- [ ] **`P3-01`**: Build `/vets` (`VetFinder.tsx`, `VetCard.tsx`) with 8-division tabs (`GlassTabs`), 64-district selector (`GlassSelect`), clinic type & service filters, 24/7 Emergency switch, sort control, DLS `16358` banner, and one-tap Copy/Call/Directions (`GlassButtonGroup`).
- [ ] **`P3-02`**: Add lazy-loaded Leaflet map view (toggle List / Map) with clustered markers across Bangladesh.
- [ ] **`P3-03`**: Migrate PawNir's slot-safe vet appointment booking (`/api/bookings` + `GlassDateReel` + `GlassSlideToConfirm` + `Asia/Dhaka` conflict check) for partner clinics.

---

## Phase 4 — Unified Adoption Hub & Live Lost/Found Rescue (`/adopt`, `/lost-found`, `/report`)

- [ ] **`P4-01`**: Build `/adopt` & `/adopt/[id]` with species tabs (`All | Dogs | Cats`), dynamic Open Graph card (`opengraph-image.tsx`), printable agreement (`/adoption-form`), and Kuttawaala (`17K+`) / Catwaala (`450K+`) Facebook community bridges.
- [ ] **`P4-02`**: Port PawNir's branded Adoption Application PDF endpoint (`/api/adoptions/[id]/pdf`) and responsible-adoption submission flow.
- [ ] **`P4-03`**: Build `/lost-found` live feed with area/species filtering, sightings timeline, area alert subscriptions, and owner `Mark as Reunited` control.
- [ ] **`P4-04`**: Build `/report` 4-step guided emergency wizard (`Situation → Location → Details → Contact`) with Leaflet `LocationPicker`, photo upload to Firebase Storage, and signature `sweepPage` success transition.

---

## Phase 5 — PawNir Crown Jewels & Consolidated Welfare Modules

- [ ] **`P5-01`**: Build `/donors` (Blood Donor Registry) with feline (`A/B/AB`) & canine (`DEA 1.1-/+`) compatibility engine, donor registration, and privacy-safe `GlassSlideToConfirm` connection requests (zero exposed raw phones).
- [ ] **`P5-02`**: Build `/fosters` (Verified Foster & Shelter Network) with isolation/capacity tags, map links, foster requests, and operator-verified reviews.
- [ ] **`P5-03`**: Build `/memorial` (Rainbow Bridge Memorial Wall) unifying dog & cat tributes, sky lantern counter, tribute modal, and lazy-loaded Three.js canvas with reduced-motion fallback.
- [ ] **`P5-04`**: Build `/resources` & `/resources/[slug]` (Care Library merging all 6 dog & cat guides), `/faq` (categorized `GlassAccordion`), and `/quiz` (dual-species Companion Matchmaker).
- [ ] **`P5-05`**: Build `/community` (unified hub spotlighting both FB communities & moderators), `/volunteer` (unified rescue squad form), `/donate` (transparent Dog / Cat / General Rescue funds), and authenticated `/dashboard` + `/profile`.

---

## Phase 6 — Unified Admin, Mobile/PWA Parity & Legacy Domain Sunset

- [ ] **`P6-01`**: Build role-guarded `/admin/*` console (overview, vets, dogs/cats, bookings, donors, fosters, reports, adoptions, volunteers, donations, memorials, users, audit logs) writing every mutation through `AuditService`.
- [ ] **`P6-02`**: Verify PWA manifest, offline fallback, Capacitor (`capacitor.config.json`), and TWA (`twa-manifest.json` + `.well-known/assetlinks.json`).
- [ ] **`P6-03`**: Run WCAG AA contrast, Lighthouse, and throttled mobile WebGL2 Liquid Glass performance audits; verify graceful CSS fallback under `prefers-reduced-motion`.
- [ ] **`P6-04`**: Deploy soft-launch cross-banner on `kuttawaala.com` and `catwaala.com`, then activate **permanent `301` Edge redirects** mapping every legacy path to `pawnir.com` (full map in `docs/context/consolidation-and-data.md`).
- [ ] **`P6-05`**: Submit Google Search Console Change of Address for both domains, update Facebook Page/Group bios (`80K+`, `17K+`, `450K+`) to `pawnir.com`, and archive legacy repos read-only.
