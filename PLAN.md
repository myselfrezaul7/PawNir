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
- [x] **`P6-03b`**: Flagship upgrade & Kuttawaala whole-site blend (`81cc78c`, `93a83fa`): 62 Google Maps shelters/fosters across all 8 divisions (Vet-style info + `Pin Map` / `Directions`, zero Request buttons), Firebase Google Auth + dynamic `/dashboard`, Kuttawaala 4-step Liquid Glass `/report` wizard (5 MB JPG/PNG/WebP photo-only cap, no videos, subtle warning), exact Kuttawaala `/volunteer` animations + CSP-safe 150-particle confetti burst, floating pill header, Kuttawaala footer, and 2-column mobile grids site-wide.
- [ ] **`P6-04`**: *(External DNS/hosting action)* Deploy soft-launch cross-banner on `kuttawaala.com` and `catwaala.com`, then activate **permanent `301` Edge redirects** (`vercel.json` / Cloudflare rules ready in repo; see `docs/context/consolidation-and-data.md`).
- [ ] **`P6-05`**: *(External account action)* Submit Google Search Console Change of Address for both domains, update Facebook Page/Group bios (`80K+`, `17K+`, `450K+`) to `pawnir.com`, and archive legacy repos read-only.

---

## Phase 7 — Android Performance (60–80% Boost), Official Logo/Favicons & Mobile Polish

> **Goal:** Enhance existing pages for mid-range & budget Android devices on Bangladesh 3G/4G networks with zero new features—slashing JS/image payload, enabling instant static Cloudflare Edge caching, removing WebGL2 scroll jank, and polishing the mobile navbar, footer, keyboard UX, and offline shell.

- [x] **`P7-01a`**: Convert uploaded `pawnir_logo_test.png` (`1.6 MB`) into tightly centered, high-contrast web assets: `public/pawnir-logo.webp` (`37 KB`, transparent), `public/pawnir-logo-badge.webp` (`31 KB`, `#09090b`), and full dark-backed favicon/PWA icon suite (`favicon.ico`, `favicon-32x32.png`, `apple-touch-icon.png`, `favicon-192x192.png`, `favicon-512x512.png`, `favicon.png`).
- [x] **`P7-01b`**: Wire explicit `icons` metadata (`icon`, `shortcut`, `apple`) in `src/app/layout.tsx`; convert the 2 active hero PNGs (`hero-baby-stray-sleeping-vector.png` `605 KB` & `hero-bangladesh-stray-vector-02.png` `401 KB`) to crisp `.webp` (`~40–60 KB`), update `FlagshipFoundation.tsx` & `BeforeAfterSlider.tsx`, and delete unused legacy `public/hero-*.jpg/png`, `public/pawnir-logo.jpg`, and `public/favicon.jpg` (~10 MB removed).
- [x] **`P7-02`**: Eliminate ~1 MB of eager Firebase JS chunks on anonymous loads by switching static `firebase/auth` and `firebase/firestore` imports in `src/contexts/AuthContext.tsx` to lazy dynamic `import()` only when `isFirebaseConfigured()` is true or on sign-in/profile sync.
- [x] **`P7-03`**: Convert `/` (`src/app/page.tsx`) and `/vets` (`src/app/vets/page.tsx`) from Dynamic SSR (`ƒ`) to 100% Static Edge HTML (`○`) by reading `?from=`, `?q=`, and `?emergency=` client-side; replace render-blocking Google Fonts `<link>` in `src/app/layout.tsx` & `src/app/globals.css` with build-time self-hosted `next/font/google` (`Geist`, `Plus_Jakarta_Sans`, `Hind_Siliguri` with `display: "swap"`).
- [x] **`P7-04`**: Android GPU & 60–120Hz smoothness: replace remaining static WebGL2 `<GlassCard>` wrappers on `/dogs`, `/dogs/adopt`, `/dogs/report`, `/cats`, `/cats/adopt`, `/cats/report`, `/about`, `/contact`, `/resources/[slug]`, and `/guides/[slug]` with `.glass-tile gpu-card` (keep `src/components/liquid-glass/` 100% verbatim); tune mobile `.glass-tile` under `@media (hover: none), (max-width: 767px)` to `blur(8px)` + `92%` surface; add `-webkit-tap-highlight-color: transparent`, `touch-action: manipulation`, `overscroll-behavior-y: contain`, and `min-h-dvh` in `globals.css` / `PageShell.tsx` / `FlagshipFoundation.tsx`.
- [x] **`P7-05`**: Android keyboard, toast, error & offline resilience: move `<GlassToaster>` in `src/components/theme-provider.tsx` to `side="top"` so toasts never collide with `MobileBottomNav`; upgrade form inputs across `ReportWizardClient.tsx`, `VolunteerFormClient.tsx`, `VetDirectoryClient.tsx`, `FostersClient.tsx`, and `DonateClient.tsx` to `text-base sm:text-sm` with `inputMode`, `enterKeyHint`, and `autoComplete`; add `src/app/loading.tsx` skeleton & `src/app/error.tsx` recovery screen with 1-tap `Call 16358`; upgrade `public/sw.js` to `pawnir-shell-v2` with stale-while-revalidate caching for static images/icons/fonts + `/` & `/offline`.
- [x] **`P7-06`**: Navbar & Footer mobile polish: remove `"Kuttawaala + Catwaala · BD"` (`t.brand.tagline`) from `SiteHeader.tsx`, `SiteFooter.tsx`, and `MobileBottomNav.tsx` dialog subtitle; render `/pawnir-logo.webp` inside a `#09090b` rounded badge in `SiteHeader` & `SiteFooter`; add `env(safe-area-inset-bottom)` clearance to `MobileBottomNav`, compact 2-col `More` sheet (fix `"52+"` → `"62"` fosters), balanced 2-col mobile footer top bar (`Support the Paws` & `DLS 16358`), and `size-11` (`44×44px`) social targets.

---

## Phase 8 — Silky Mobile Scroll, Instant Search, PetBhai-Style Login, Volunteer & SEO Upgrade

> **Goal:** Eliminate remaining Android scroll jank, replace homepage WebGL search/counters with zero-WebGL instant search, declutter `/volunteer`, standardize jelly submit buttons, ship PetBhai-style email/password login, organize the mobile More drawer, and upgrade technical SEO with dynamic OG images + JSON-LD.

- [x] **`P8-01`**: Mobile scroll fixes — scope `html { scroll-behavior: smooth; }` under `@media (hover: hover)`; make `.cv-auto` `contain: layout style;` with zero `content-visibility: auto`; disable `.glass-tile` `backdrop-filter` on mobile (`backdrop-filter: none; background: var(--surface)`); add reduced-motion-safe `.scroll-reveal` / `.scroll-reveal-visible` utilities; replace `SiteHeader` `GlassButtonGroup` with CSS frosted pill controls; replace homepage `GlassSearch` + 3 `GlassCounter` WebGL loops with `InstantSearch` + crisp `tabular-nums` counters (`145`, `62`, `64`); tighten mobile section spacing and trim verbose mobile copy/CTA repetition.
- [x] **`P8-02`**: Build zero-WebGL `src/components/home/InstantSearch.tsx` pre-indexing 145 Vets, 62 Shelters/Fosters, `ANIMALS` adoptions, `BLOOD_DONORS`, and 6 `CARE_RESOURCES` with normalized lowercase search strings; `useDeferredValue` zero-delay filtering, category pills (`All`, `Vets`, `Shelters`, `Adopt`, `Donors`, `Guides`), top-8 ranked dropdown, clear `X`, keyboard `↑`/`↓`/`Enter`/`Esc`, 1-tap routing to `/vets?q=...`, `/fosters`, `/adopt/[id]`, `/donors`, `/guides/[slug]`, and `text-base sm:text-sm` + `enterKeyHint="search"`.
- [x] **`P8-03`**: Clean Kuttawaala-style `/volunteer` — remove all 6 `"Choose how you want to help"` role cards (role selected via `"I want to help with…"` dropdown); match centered `Join the Rescue Team` hero + 2-column sticky `Why Volunteer?` & Application Form cards; IntersectionObserver `.scroll-reveal` animations, hover-scaling amber bullets, CSP-safe 150-particle `canvas-confetti` burst, zoom-in confirmation; replace `GlassActionButton` with full-width `<GlassButton type="submit" material="tinted">` (`Submit Application` label + loading state).
- [x] **`P8-04`**: Standardize jelly submit buttons on verbatim `<GlassButton material="tinted">` (removing mis-stretched full-width `GlassActionButton`) across `VolunteerFormClient.tsx`, `LoginClient.tsx`, `DashboardClient.tsx` (Save Profile), `ProfileClient.tsx` (Save Profile), `DonateClient.tsx` (Submit Rescue Pledge), `AdoptionApplyDialog.tsx`, `DonorsClient.tsx`, `LostFoundClient.tsx`, `MemorialWallClient.tsx`, and `ReportWizardClient.tsx` (Next Step / Back).
- [x] **`P8-05`**: PetBhai-style `/login` (zero math verification) — add lazy Firebase email/password helpers in `AuthContext.tsx` (`signInWithEmail` with `browserLocalPersistence`/`browserSessionPersistence`, `signUpWithEmail`, `sendPasswordReset`) via dynamic `import("firebase/auth")`; rebuild `LoginClient.tsx` as centered `max-w-md` warm-glow `rounded-3xl` card with `#09090b` logo badge, `Welcome Back!`/`Create Account`, full-width jelly Google `G` button, `OR` divider, Email + Password with eye toggle, `Keep me signed in` + `Forgot password?`, jelly submit button, sign-up toggle, and setup notice + `Explore Local Dashboard →` only when Firebase is not configured.
- [x] **`P8-06`**: Mobile More drawer & footer cleanup — collapse 19 flat tiles into pinned `Account` + collapsible `Rescue & Care`, `Learn & Community`, and `Get Involved` accordion groups with `ChevronDown` rotation and tidy `English / বাংলা` toggle; remove `"বাংলায় দেখুন"` / `"Switch to English"` (`toggleLocale`/`locale`) from `SiteFooter.tsx`.
- [x] **`P8-07`**: Comprehensive SEO upgrade — add dynamic `src/app/opengraph-image.tsx` (`1200×630` PNG via `next/og` `ImageResponse`) wired into `layout.tsx` `openGraph`/`twitter`, plus `keywords`/`authors`/`creator`/`robots`; add reusable `src/components/seo/JsonLd.tsx` for `Organization` + `WebSite` `SearchAction` (`/vets?q={search_term_string}`) in root layout, `FAQPage` on `/faq`, `Article` + `BreadcrumbList` on `/guides/[slug]` and `/resources/[slug]`; canonicalize `/resources/[slug]` to `/guides/[slug]` and drop duplicate `/resources/[slug]` sitemap entries; add unique route `openGraph` + `twitter` title/description to `/vets`, `/fosters`, `/adopt`, `/report`, `/volunteer`, `/donors`, and `/community`.

---

## Phase 9 — Best-in-Class Mobile Experience & 60–80% Upgrade to Existing Resources

> **Goal:** Deliver a major speed, reliability, utility, and mobile-UX leap across existing PawNir features—fixing silent surface/GPU bugs, lazy-loading search data, adding GPS Near Me sorting + Vet favorites, client-side photo/avatar compression, draft recovery, interactive Bangladesh care handbooks, full core EN/BN translation, and offline emergency PWA resilience.

- [x] **`P9-01`**: Visual bug fixes, GPU loop cleanup & dead-file removal — replaced undefined `bg-card/*` with `.glass-tile` (`DonorsClient`, `AdminConsoleClient`, `MatchmakerQuizClient`, `AuthStatusPanel`, `offline/page.tsx`); replaced marquee `GlassBadge` tickers on cards with crisp static frosted pills (`ResourcesClient`, `MemorialWallClient`, `MatchmakerQuizClient`, `AdminConsoleClient`); fixed `MobileBottomNav` so secondary routes highlight `More` instead of `Home`; deleted unused `PulseSnapshot.tsx`, `SuccessStories.tsx`, and `public/og-image.svg`.
- [x] **`P9-02`**: GPS "Near Me", Vet favorites, native Share & lazy deep-linked search — added `src/lib/geo.ts`, `src/lib/share.ts`, `ShareButton.tsx`, and lazy-loaded `src/lib/search-index.ts` (shaving ~150 KB of static vets/fosters data off `/` initial JS); added 1-tap `Near Me` distance sorting + Heart favorite toggles (synced to `/dashboard` with `Call` button) + Share + active-filter clear pill to `VetDirectoryClient` & `FostersClient`; added client-side `?q=` deep-linking to `FostersClient` & `DonorsClient` (with cat-type auto-selection); upgraded `InstantSearch` with recent searches and 1-tap `tel:` Call buttons on Vet results.
- [x] **`P9-03`**: Smart client-side image compression, draft recovery & persistence — added zero-dependency `src/lib/image-compress.ts` (`<= 1600px` WebP/JPEG compression preserving the strict 5 MB photo-only/no-video cap on `/report`, plus `256×256` `< 30 KB` avatar compression on `/dashboard`); added `sessionStorage` draft auto-save/restore (`pawnir_report_draft_v1`) to `ReportWizardClient`; persisted `reunitedIds`, `extraSightings`, and `alertArea` in `localStorage` on `LostFoundClient`; wired `ShareButton` into `/report`, `/lost-found`, `/adopt/[id]`, `/vets`, `/fosters`, and `/guides/[slug]`.
- [x] **`P9-04`**: Rich interactive care handbooks — upgraded all 6 guides in `src/data/guide-content.ts` with Bangladesh-specific interactive checklists, Safe vs. Toxic tables (`Paracetamol/Napa`, onions/garlic, cooked bones, cow's milk, lilies), and vaccination/deworming timelines; built `GuideInteractiveClient.tsx` with passive RAF top reading progress bar, persisted `localStorage` checklist progress, and 1-tap Share; wired into `/guides/[slug]` and `/resources/[slug]`.
- [x] **`P9-05`**: True bilingual EN/BN coverage across core mobile flows — expanded `src/i18n/en.ts` and `src/i18n/bn.ts` and wired `useLanguage()` into `SiteHeader`, `MobileBottomNav`, `SiteFooter` (keeping footer language toggle removed), `FlagshipFoundation`, `InstantSearch`, `VetDirectoryClient`, `FostersClient`, and `ReportWizardClient`.
- [x] **`P9-06`**: Offline emergency PWA & mobile ergonomics — upgraded `public/sw.js` to `pawnir-shell-v3` with network-first HTML navigation (`2.5s` timeout → cache fallback) and precached `/`, `/vets`, `/fosters`, `/guides/emergency-vet-list`, and `/offline`; upgraded `src/app/offline/page.tsx` with 6 statically curated verified emergency/university clinics; added `.scrollbar-none` and `.scroll-strip-fade` utilities in `globals.css` for clean touch-swipe division strips.

---

## Phase 10 — Editorial Homepage Redesign, Subtle Landing Photo & Architectural Footer

> **Goal:** Declutter `/` from 8 crowded bands into 4 calm editorial bands anchored by a subtle monochrome film landing photograph (Option C, Pexels #31308251), migrate `Quick Answers` to `/faq`, remove the Before & After comparison and unused vector assets, rebuild the footer into a grounded architectural layout, fix adoption species mapping, and resolve narrow-mobile button truncation.

- [x] **`P10-01`**: Subtle monochrome landing photo & editorial hero — optimized Option C (`hero-pawnir-editorial.webp`, `1200×900`, `85.8 KB`, local asset) with full-bleed bottom-scrim blend on mobile and hairline `aspect-[4/3]` framing on desktop; removed pulsing pill badge, gradient text clips, and overlapping floating counter; added 2 focused CTAs (`Adopt a Pet`, verbatim `GlassButton` `Find a Vet`), quiet inline emergency link (`Report SOS · Call 16358`), and a single 4-metric hairline proof strip.
- [x] **`P10-02`**: Decluttered 4-band homepage & 100% EN/BN bento — compacted `FlagshipFoundation.tsx` from 805 lines (8 bands) to 4 calm bands (`Hero + Search + Proof Strip` → `Unified Platform Bento` → `Featured Rescues + Quiet Happy Tails + Slim PetBhai Bar` → `Calm Closing CTA`); removed duplicate Mission Stats grid, nested Dual-Pathway box, and glowing purple/fuchsia `PetBhai` card; localized all 6 Bento card titles, descriptions, and meta captions in `src/i18n/en.ts` & `src/i18n/bn.ts`.
- [x] **`P10-03`**: Moved `Quick Answers` to `/faq` — migrated `"Do old Kuttawaala and Catwaala links still work?"` (`ku-3`) and clarified unification/PetBhai transparency in `src/data/faq.ts` (auto-indexed by `/faq` `FAQPage` JSON-LD) and removed `HOME_FAQ` + `GlassAccordion` from `/`.
- [x] **`P10-04`**: Removed Before & After comparison & unused vectors — deleted `src/components/home/BeforeAfterSlider.tsx`, `public/hero-baby-stray-sleeping-vector.webp`, and `public/hero-bangladesh-stray-vector-02.webp`.
- [x] **`P10-05`**: Grounded architectural footer — rebuilt `SiteFooter.tsx` directly on `border-t border-border/70 bg-surface/65` without detached top action pills or heavy boxed `.glass-tile`; integrated `Support` & `DLS 16358` inline in the brand column, balanced 2-col mobile / 3-col desktop links (`Platform`, `Care Resources`, `Connect`), monochrome social buttons, clean bottom bar (`About`, `FAQ`, `Contact`, `PetBhai.com ↗`), keeping language toggle removed.
- [x] **`P10-06`**: Species accuracy & mobile micro-polish — expanded `AnimalSpecies` in `src/data/animals.ts` to preserve `rabbit` (`Snowball`) and `bird` (`Rio`) with accurate icons across `/`, `/adopt`, and `/adopt/[id]` (`AdoptionApplyDialog`); added `.scrollbar-none` to `/dashboard` tabs (`DashboardClient.tsx`); used concise `Map` / `Pin` labels below `sm` on `VetDirectoryClient` and `FostersClient` to prevent `Direc...` truncation on narrow screens.

---

## Phase 11 — Kuttawaala Volunteer Card-Stack, Flagship Dashboard, Free Data Management & Admin Console

> **Goal:** Restore the exact Kuttawaala mobile sticky card-stack scroll animation on `/volunteer`, upgrade `/dashboard` into a flagship command center, wire all forms to free `pawnir-99` Firebase Spark Firestore via Cloudflare-safe REST transport, and launch a strictly server-guarded `/admin` console with 1-click CSV/JSON exports.

- [x] **`P11-01`**: Exact Kuttawaala sticky card-stack on `/volunteer` — unprefixed `sticky top-20 z-0 sm:top-24` on `Why Volunteer?` with elevated `z-10` opaque frosted form card gliding up over it and peeling cleanly down on scroll-up; passive RAF `--stack-p` depth scale/opacity (mobile only, reduced-motion safe); added `area` input, optional auth Bearer header, and localStorage history.
- [x] **`P11-02`**: Flagship `/dashboard` overhaul — SVG Rescue Rank progress ring, strict admin-only shortcut banner, 1-tap Rescue Command Strip, 4 zero-WebGL `tabular-nums` KPI cards, 6 tabs (`Overview`, `Bookings`, `Saved`, `Reports`, `Badges`, `Account`), live Firestore Vet Bookings with cancel, district-matched emergency vets, Impact Quests, report status toggle, JSON data export, and EN/BN `dashboardUI` translations.
- [x] **`P11-03`**: Cloudflare-safe Firebase Admin REST & persistence — enabled `preferRest: true` in `firebase-admin.ts`; created `src/lib/admin-auth.ts` (`verifyAdminRequest`, `writeServerAuditLog`); wired Firestore persistence on `/api/volunteers`, `/api/adoptions` (+ PDF Firestore lookup), `/api/donors/request`, and new `/api/donations` (`DonateClient`).
- [x] **`P11-04`**: Server-guarded Admin APIs & exports — added `/api/admin/me`, `/api/admin/data` (low-read `.count().get()` overview aggregations), `/api/admin/records` (`PATCH`/`DELETE` + mandatory `admin_audit_logs`), and `/api/admin/export` (UTF-8 BOM formula-safe CSV for Google Sheets/Excel + full JSON backup).
- [x] **`P11-05`**: Production Admin Console UI & role-aware nav — rebuilt `AdminConsoleClient.tsx` with 4-state security gate (signed-out, setup pending, 403 denied, verified admin), live search, moderation queues, audit timeline, and Blob CSV/JSON downloads; added `isAdmin` check to `AuthContext` and admin shortcut inside `MobileBottomNav`.
- [x] **`P11-06`**: Hardened `firestore.rules`, independent `firebase-rules-auditor` score `4/5` (zero critical/major/moderate issues; `admin_notes` isolated, `blood_donors` verified-drop on medical edits, immutable `points`/`earnedBadges`, aligned `donor_requests` statuses), `scripts/setup-admin.mjs`, enabled `firestore.googleapis.com` + created free-tier Native `(default)` database in `asia-south1` on `pawnir-99`, and released ruleset `d6fc1acc-db71-460f-b0ac-47a4e852312d`.

---

## Phase 12 — Authentic Liquid Glass UI v4.0.7 Upgrade, Search Focus Fix, Header `GlassSearch` (`⌘K`), Rebuilt Mobile `More` Sheet & Optical Cards

> **Goal:** Eliminate the green square focus bug on search taps, upgrade `src/components/liquid-glass/` verbatim to v4.0.7 (+ `GlassCarousel`), add a global Header Search button & `⌘K` `GlassSearch` overlay, rebuild the mobile `More` sheet with `GlassTabs` + `Switch` + `GlassButtonGroup`, and modernize cards across PawNir with `onemorethink.dev` optical ingredients while preserving 120Hz mobile scroll.

- [x] **`P12-01`**: Wrapped base element & `:focus-visible` rules inside `@layer base` in `src/app/globals.css` (fixing Tailwind v4 unlayered cascade override that drew green rectangles on search inputs) and upgraded `.glass-tile` globally with exact `GlassCard` optical ingredients (white/86 specular rim + dual ambient shadow in light mode; Glisse `#242428/74` smoked rim in dark mode; `backdrop-filter: none` on mobile `<= 767px`/touch).
- [x] **`P12-02`**: Ran verbatim registry refresh (`shadcn@4.24.1` → `liquid-glass.json`) and installed `src/components/liquid-glass/glass-carousel.tsx` verbatim from `bilalgursen/liquid-glass`. Zero manual edits inside `src/components/liquid-glass/`.
- [x] **`P12-03`**: Added `GlobalSearchModal.tsx` (verbatim `GlassSearch`, `arrive`, `tempo="quick"`, `surface="hybrid"`, 4 budding droplets + `Guides` chip, lazy `import("@/lib/search-index")`, `⌘K`/`Ctrl+K`, derived `openPath === pathname` state), mounted globally in `theme-provider.tsx`; upgraded `SiteHeader.tsx` to verbatim `GlassButtonGroup` (`Search`, separator, `BN/EN`, `Theme`, `16358` with `reveal` labels) and optical header rim; polished `InstantSearch.tsx` (zero green square, rounded pill `focus-within`, `⌘K` chip, `.glass-tile` tray).
- [x] **`P12-04`**: Rebuilt `MobileBottomNav.tsx` `More` sheet with zero `<details>` accordions — quick Search button in header, pinned Account/Admin optical card, verbatim `GlassTabs` (`Rescue` · `Learn` · `Join`), unified `.glass-tile` 52px list rows, unclipped Liquid Glass `Switch` for Dark Mode, and verbatim `GlassButtonGroup` for `EN/বাংলা` + `DLS 16358`.
- [x] **`P12-05`**: Upgraded `FlagshipFoundation.tsx` (floating `<GlassCard>` hero photo caption pills, `.glass-tile gpu-card rounded-[24px] sm:rounded-[28px]` Bento/Rescue/Partner cards, Happy Tails upgraded to verbatim `GlassCarousel` showing all matching stories); replaced `/vets` (`24/7 Emergency Only`) & `/adopt` (`Vaccinated only`) toggles with verbatim Liquid Glass `Switch` and unified `/vets`, `/adopt`, `/fosters` card radii; upgraded `/dashboard` Rescue Rank Ring with focal `<GlassCard surface="hybrid">` over ambient glow and localized remaining hero controls.
- [x] **`P12-06`**: Synced `docs/context/design-system-liquid-glass.md` & `PLAN.md`, ran `pnpm verify` + `pnpm build:cf`, and live-audited `360×800`, `390×844` (Light/Dark/BN), and `1280×800` in browser.

---

## Phase 13 — Authentic `GlassMenu` More Popover, Mobile Top Bar Cleanup, `GlassActionButton` Droplets, Search Overhaul, SEO Revamp & Site-Wide Speed Polish

> **Goal:** Eliminate slowness and sloppiness in existing surfaces without adding new features: replace the 11.9s centered `More` modal with an anchored single-surface `GlassMenu`, remove the mobile header Call button, align flagship CTAs with `onemorethink.dev`'s separated floating-arrow `GlassActionButton`, overhaul dynamic search (BN aliases + fuzzy typos + full guide text + synchronous modal layers), upgrade SEO across all 26 public routes + `llms.txt`, and speed up `/vets`, `/fosters`, `/dashboard`, `/adopt`, `/report`, `/guides`, and `/login`.

- [x] **`P13-01`**: Replaced the heavy centered `More` `GlassDialog` in `MobileBottomNav.tsx` with a 4-tab `GlassTabBar` (`Home`, `Vets`, `Adopt`, `Report`) + `8px` gap + anchored single-surface `GlassMenu` (`grow`, `side="top"`, `align="end"`, `tempo="quick"`, `GlassMenuGroup`/`GlassMenuLabel`/`GlassMenuItem` + native `GlassMenuCheckboxItem` Dark Mode, zero nested canvases, zero `<Link>` prefetches); upgraded desktop `EmergencyFAB.tsx` to an anchored `GlassPopover` (`morph`).
- [x] **`P13-02`**: Cleaned up the mobile top bar in `SiteHeader.tsx` — removed the `16358` Call button on mobile (`max-sm:hidden!` overriding `GlassButtonGroupItem`'s `inline-flex`), restored the `PawNir` wordmark at `360px+`, and raised touch tap heights cleanly.
- [x] **`P13-03`**: Upgraded flagship CTAs to verbatim `onemorethink.dev` separated floating-arrow `GlassActionButton` (`[ Label ] ( → )`, intrinsic width, max 1 per screen) on `/` hero (`Adopt a Pet`), `/volunteer` (`Submit Application`), `/donate` (`Submit Pledge`, also fixing `"Any Amoun"` clipping), and `/adopt/[id]` dialog (`Submit Request`).
- [x] **`P13-04`**: Overhauled dynamic search (`src/lib/search-index.ts`, `GlobalSearchModal.tsx`, `InstantSearch.tsx`) — added quick `pages` layer (11 routes), full `GUIDE_DETAILS` indexing (`rabies`, `napa`, `vaccine`), Bengali division/term aliases (`ঢাকা`, `সিলেট`, `স্বেচ্ছাসেবী`, `জলাতঙ্ক`), 1-edit fuzzy typo fallback, shared `searchEntries()`, synchronous pre-loaded `GlassSearch` layers (eliminating mobile half-row clipping & 5-way async races), and clean query interpolation.
- [x] **`P13-05`**: Full SEO revamp across all 26 public routes — added `buildPageMetadata`, `buildBreadcrumbJsonLd`, and `buildCollectionPageJsonLd` in `src/lib/seo.ts`; wired canonical + OG + Twitter cards + structured JSON-LD (`CollectionPage`/`ItemList`/`BreadcrumbList`/`AboutPage`/`ContactPage` w/ DLS `16358`) into every route; deterministic `src/app/sitemap.ts`; added `public/llms.txt`.
- [x] **`P13-06`**: Speed & mobile polish across slow/rough existing pages — reduced initial `PAGE_SIZE` to `12` with collapsible mobile filters, untruncated 2-col phone numbers, and conjunct-safe optical Load More buttons on `/vets` & `/fosters` (plus fixed `"Boarc"` clipped tab on `/fosters`); replaced `/dashboard` overflowing 6-tab `GlassTabs` with instant zero-WebGL scrollable tabs and full BN parity; localized `/adopt` & moved listings above the fold; preloaded Leaflet `LocationPicker` on `/report` Step 1, moved blue Facebook banner below the wizard (with high-contrast `Cats` CTA), and localized feed pills; added searchable optical cards to `/guides` & `/resources`; removed raw `NEXT_PUBLIC_FIREBASE_*` text from `/login`.
- [x] **`P13-07`**: Run `pnpm verify` + `pnpm build:cf`, live `/browser` speed & visual re-benchmark across `360×800`, `390×844` (Light/Dark/BN), and `1280×800`, commit & push to `origin/main`, and update `walkthrough.md`.

---

## Phase 14 — True 120Hz+ VRR Speed, Senior-Engineer Polish & Security Hardening

> **Goal:** Zero new features. Achieve true 120Hz/144Hz/240Hz VRR fluidity, close 2 Critical + 3 High + 3 Medium security vulnerabilities, remediate all `pnpm audit` CVEs, and finish targeted mobile/UX polish.

- [x] **`P14-01`**: Shared security guards & CVE remediation — bounded LRU `rate-limit.ts` (`MAX_BUCKETS = 10_000`), `cf-connecting-ip`-first `getClientIp`, `verifySameOrigin`, `Content-Type: application/json` (`415`), `16 KB` cap (`413`), `generateSecureId`, `bdPhoneSchema`, Web3Forms timeout, and `pnpm-workspace.yaml` overrides (`0` CVEs across prod + dev).
- [x] **`P14-02`**: Closed Critical PII vulnerabilities — CSPRNG IDs + expiring HMAC-SHA256 tokens (`timingSafeEqual`) + sandbox CSP + authenticated admin Blob fetch on `/api/adoptions/[id]/pdf`; moved `contactName`/`contactPhone` out of public Firestore `reports` into admin-only `report_contacts/{id}` with admin merge & cascade delete.
- [x] **`P14-03`**: Hardened headers, auth, storage & sinks — dropped prod `'unsafe-eval'`, added `upgrade-insecure-requests`, HSTS, `COOP: same-origin-allow-popups`, `CORP: same-origin`, `X-DNS-Prefetch-Control: off`; `checkRevoked: true` + `emailVerified` gate in `admin-auth.ts`; split `storage.rules` `create, update` vs `delete` + safe filename regex; guarded `FosterMap` HTTPS links and `JsonLd` escaping.
- [x] **`P14-04`**: Slashed WebGL2 canvases (`14` → `<= 4–5`) & initial `/` JS — added `useMediaQuery` unmounting (`MobileBottomNav`, `EmergencyFAB`, desktop hero `<GlassCard>`), `NearViewport` lazy `GlassCarousel`, zero-canvas `SiteHeader` optical capsule with DOM `data-hidden` scroll toggle, server-passed homepage stats in `src/app/page.tsx`, lazy `@/i18n/bn`, and idle-deferred Firebase Auth bootstrap.
- [x] **`P14-05`**: Compositor-only 120Hz–240Hz CSS, rAF & SW v4 — removed `.gpu-card` `box-shadow` transition/permanent `translate3d` and repeating desktop `.glass-tile` `backdrop-filter`; released `will-change` on `.scroll-reveal-visible`; added `.cv-band`; lazy-imported Three.js + `dt`-normalized + visibility/viewport-paused `LanternCanvas`; cached `scrollHeight` in `GuideInteractiveClient`; bumped `public/sw.js` to `pawnir-shell-v4` with `CacheFirst` static chunks and private route bypass.
- [x] **`P14-06`**: Targeted polish — fixed 11-digit `/vets` phone pill legibility at `360px`/`390px`, added hover search-index prewarm in `InstantSearch`, updated legacy `vercel.json` redirects (`/volunteer`, `/donate`, `/faq`), and synced `docs/context/*`.
- [x] **`P14-07`**: Independent `firebase-rules-auditor` audit (`4/5`, zero critical/major/moderate issues) + live deploy to `pawnir-99` (`e7394d29-e88e-41d2-b454-ec0723c0f403`), `pnpm verify`, `pnpm audit` (`0` CVEs), HTTP security probes, live `/browser` audit (plus `EmergencyFAB` contrast fix), and commit + push to `origin/main`.
