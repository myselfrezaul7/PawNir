# Design System — Liquid Glass UI v4.0.7 (`onemorethink.dev`)

## Core Contract
- Installed verbatim into `src/components/liquid-glass/` via `pnpm dlx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/liquid-glass.json --yes --overwrite` (plus verbatim `glass-carousel.tsx` from `bilalgursen/liquid-glass`).
- **Never** modify, port, or simplify WebGL2 shaders or spring constants inside `src/components/liquid-glass/`.
- One shared WebGL2 context renders all glass surfaces and pauses completely when idle. Automatic plain-CSS fallback runs when WebGL2 is unavailable or `prefers-reduced-motion: reduce` is enabled.

## Visual & Theme Tokens
- **Light Mode**: Warm editorial stone canvas (`#faf9f6`), white cards (`#ffffff`), muted sand (`#f2f0eb`), ink foreground (`#111110`), muted text (`#57534e`).
- **Dark Mode**: Deep obsidian (`#09090b`), surface (`#111114`), muted (`#18181b`), crisp foreground (`#f4f4f5`), muted text (`#a1a1aa`).
- **Semantic Accents**: Verified Emerald (`#059669`), Rescue Amber (`#d97706`), Emergency Rose (`#e11d48`).
- **Typography**: `Plus Jakarta Sans` (display headings), `Geist` (UI/body), `Hind Siliguri` (Bengali script via `next/font/google`).
- **Contrast & Focus**: Every text-on-glass surface must preserve >= 4.5:1 WCAG AA contrast. All base element rules and `:focus-visible` live inside `@layer base` in `src/app/globals.css` so Tailwind v4 `outline-none` works cleanly (zero sharp green squares on search inputs; rounded pill containers own `focus-within` rings).

## Component-to-Feature Mapping (One Verb Each)
- `InstantSearch` (**Find**, inline on `/`, zero-WebGL) — Homepage pill search delegating to shared `searchEntries()` (`src/lib/search-index.ts`) across Vets, Shelters, Adoptions, Donors, full-text Guides (`GUIDE_DETAILS`), and quick Pages with Bengali aliases and 1-edit fuzzy fallback
- `GlobalSearchModal` + `GlassSearch` (**Summon / Find**, global `⌘K` / Header Search) — Lazy-loaded modal mounted once in `ThemeProvider` with `arrive`, `tempo="quick"`, `surface="hybrid"`, pre-loaded synchronous layers (`Vets`, `Shelters`, `Adopt`, `Donors`, `Guides`, `More`) eliminating async flicker and mobile listbox clipping
- `GlassMenu` (**Grow**) — Anchored single-surface mobile `More` popover (`side="top"`, `align="end"`, `tempo="quick"`) paired beside a 4-tab `GlassTabBar` (`8px` gap) with `GlassMenuCheckboxItem` Dark Mode toggle and zero nested canvases
- `GlassPopover` (**Morph**) — Desktop `EmergencyFAB` anchored above bottom-right (`from="bottom"`, `over="edge"`, `tempo="quick"`)
- `GlassActionButton` (**Commit**, separated floating arrow droplet, intrinsic width, max 1/screen) — Flagship primary CTAs on `/` hero (`Adopt a Pet`), `/volunteer`, `/donate`, and `/adopt/[id]` dialog
- `GlassTabs` / `GlassTabBar` (**Travel**) — Species switcher (`All | Dogs | Cats`), compact `size="sm"` `/fosters` & `/vets` controls, and 4-tab Mobile Bottom Nav (`/dashboard` uses zero-WebGL scrollable optical tabs for instant switching)
- `GlassCarousel` (**Swipe**, v4.0.7) — Happy Tails showcase on `/` with all matching stories, optical `.glass-tile` cards, and glass prev/next + droplet dot indicators
- `GlassDateReel` (**Spin**) — `Asia/Dhaka` vet appointment slot picker
- `GlassSlideToConfirm` (**Drag**) — Urgent Lost-Pet SOS, Blood Donor request, Booking confirm
- `Switch` (**Toggle**, WebGL2 physics) — `/vets` `24/7 Emergency Only`, `/adopt` `Vaccinated only` (always inside unclipped wrappers)
- `GlassButton` (`type="submit"`, `material="tinted"`) (**Press**) — Standard jelly action buttons across secondary flows
- `SiteHeader` utility capsule (zero-canvas optical pill) — Replaces nested WebGL2 `GlassButtonGroup` inside the translating frosted header so zero WebGL2 canvases re-snapshot on scroll; keeps `Search`, separator, `BN/EN`, `Theme`, and desktop-only `16358`, with DOM `data-hidden` toggle (`0` React scroll re-renders)
- `GlassCard` (**Hold**) — Focal photo/color spotlight surfaces only (desktop `>= 1024px` hero photo caption pill mounted via `useMediaQuery`, `/dashboard` Rescue Rank Ring); all route grids use `.glass-tile gpu-card rounded-[24px] sm:rounded-[28px]`
- `GlassAccordion` (**Part**) — Unified dog & cat FAQ
- `GlassToaster` (**Arrive**) — Root notification queue (mounted once in `ThemeProvider` with `side="top"` clear of `MobileBottomNav`)

## 120Hz+ / VRR Performance & Touch Rules
- Hidden responsive WebGL2 trees unmount completely via `useMediaQuery` (`src/hooks/useMediaQuery.ts`): `MobileBottomNav` returns `null` on `>= 768px`, `EmergencyFAB` returns `null` on `< 768px`, and hero `<GlassCard>` mounts only on `>= 1024px`. Below-the-fold `GlassCarousel` defers initialization via `NearViewport` (`IntersectionObserver`, `320px` margin, fixed `minHeight` for `CLS = 0`).
- `.glass-tile` uses zero-readback optical highlights (`backdrop-filter` dropped on repeating cards across both mobile and desktop) for `< 2ms` frame times on 120Hz–240Hz displays; live `backdrop-filter` stays strictly on floating chrome (`SiteHeader`, search modal).
- `.gpu-card` animates strictly compositor-safe `transform` & `border-color` (no `box-shadow` transition or permanent `translate3d`); `.scroll-reveal-visible` resets `will-change: auto`; `.cv-band` applies `content-visibility: auto; contain-intrinsic-size: auto 480px;` to below-the-fold sections and footer.
- `LanternCanvas` lazy-imports `three`, normalizes motion by `dt`, and pauses when offscreen/hidden; `LanguageContext` lazy-loads `@/i18n/bn`; homepage stats are computed server-side in `src/app/page.tsx`.
- Global mobile touch rules: `-webkit-tap-highlight-color: transparent`, `touch-action: manipulation`, `overscroll-behavior-y: contain`, and `min-h-dvh`. Forms keep `text-base sm:text-sm` inputs with explicit `inputMode`, `enterKeyHint`, and `autoComplete`.
- `public/sw.js` is `pawnir-shell-v4` with `CacheFirst` for `/_next/static/*`, network-first HTML navigation (`2.5s` timeout → offline fallback), and strict bypass for `/api/`, `/admin`, `/dashboard`, and `/login`.
