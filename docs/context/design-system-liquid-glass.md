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
- `GlassButtonGroup` (**Group**) — `SiteHeader` utility bar (`Search`, separator, `BN/EN`, `Theme`, and desktop-only `16358` via `max-sm:hidden!`; mobile top bar omits `16358` while keeping `PawNir` wordmark visible at `360px+`)
- `GlassCard` (**Hold**) — Focal photo/color spotlight surfaces only (desktop hero photo caption pill, `/dashboard` Rescue Rank Ring); all route grids use `.glass-tile gpu-card rounded-[24px] sm:rounded-[28px]`
- `GlassAccordion` (**Part**) — Unified dog & cat FAQ
- `GlassToaster` (**Arrive**) — Root notification queue (mounted once in `ThemeProvider` with `side="top"` clear of `MobileBottomNav`)

## Mobile Performance & Touch Rules
- `.glass-tile` mirrors `glass-card.tsx` optically (light: `white/86`, `inset 0 1px 0 white/92`, dual soft shadow, `blur(10px) saturate(1.5)`; dark Glisse: `rgb(36 36 40 / 0.74)`, `inset 0 1px 0 white/16`, faint black outer ring) while dropping `backdrop-filter` on mobile (`@media (hover: none), (max-width: 767px)`) for locked 120Hz scroll on 145-card grids.
- `.cv-auto` uses `contain: layout style` (no `content-visibility: auto`), `scroll-behavior: smooth` is scoped to `@media (hover: hover)`, and `.scroll-reveal` / `.scroll-reveal-visible` respect `prefers-reduced-motion`.
- Global mobile touch rules: `-webkit-tap-highlight-color: transparent`, `touch-action: manipulation`, `overscroll-behavior-y: contain`, and `min-h-dvh`.
- Forms keep `text-base sm:text-sm` inputs with explicit `inputMode`, `enterKeyHint`, and `autoComplete`; `GlassToaster` stays at top clear of `MobileBottomNav`.
- `public/sw.js` is `pawnir-shell-v3` with network-first HTML navigation and stale-while-revalidate static caching.
