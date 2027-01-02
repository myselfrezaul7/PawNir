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
- `InstantSearch` (**Find**, inline on `/`, zero-WebGL) — Homepage pill search across Vets, Shelters, Adoptions, Donors & Guides with category pills, `⌘K` shortcut hint, and keyboard navigation
- `GlobalSearchModal` + `GlassSearch` (**Summon / Find**, global `⌘K` / Header Search) — Lazy-loaded modal mounted once in `ThemeProvider` with `arrive`, `tempo="quick"`, `surface="hybrid"`, 4 budding category droplets (`Vets`, `Shelters`, `Adopt`, `Donors`) + `Guides` chip, and dynamic `import("@/lib/search-index")`
- `GlassTabs` / `GlassTabBar` (**Travel**) — Species switcher (`All | Dogs | Cats`), mobile `More` sheet (`Rescue | Learn | Join`), 8-division bar, Mobile Bottom Nav
- `GlassCarousel` (**Swipe**, v4.0.7) — Happy Tails showcase on `/` with all matching stories, optical `.glass-tile` cards, and glass prev/next + droplet dot indicators
- `GlassDateReel` (**Spin**) — `Asia/Dhaka` vet appointment slot picker
- `GlassSlideToConfirm` (**Drag**) — Urgent Lost-Pet SOS, Blood Donor request, Booking confirm
- `Switch` (**Toggle**, WebGL2 physics) — Mobile `More` sheet Dark Mode toggle, `/vets` `24/7 Emergency Only`, `/adopt` `Vaccinated only` (always inside unclipped wrappers so canvas shadows breathe)
- `GlassButton` (`type="submit"`, `material="tinted"`) (**Press / Submit**) — Standard jelly submit buttons on all forms
- `GlassButtonGroup` (**Group**) — `SiteHeader` utility bar (`Search`, separator, `BN/EN`, `Theme`, `16358` with `reveal` labels) and Mobile `More` sheet footer (`EN/বাংলা` + `DLS 16358`)
- `GlassCard` (**Hold**) — Focal photo/color spotlight surfaces only (hero monochrome photo caption pills, `/dashboard` Rescue Rank Ring); all 30+ route card grids use unified optical `.glass-tile gpu-card rounded-[24px] sm:rounded-[28px]`
- `GlassAccordion` (**Part**) — Unified dog & cat FAQ
- `GlassToaster` (**Arrive**) — Root notification queue (mounted once in `ThemeProvider` with `side="top"` clear of `MobileBottomNav`)

## Mobile Performance & Touch Rules
- `.glass-tile` mirrors `glass-card.tsx` optically (light: `white/86`, `inset 0 1px 0 white/92`, dual soft shadow, `blur(10px) saturate(1.5)`; dark Glisse: `rgb(36 36 40 / 0.74)`, `inset 0 1px 0 white/16`, faint black outer ring) while dropping `backdrop-filter` on mobile (`@media (hover: none), (max-width: 767px)`) for locked 120Hz scroll on 145-card grids.
- `.cv-auto` uses `contain: layout style` (no `content-visibility: auto`), `scroll-behavior: smooth` is scoped to `@media (hover: hover)`, and `.scroll-reveal` / `.scroll-reveal-visible` respect `prefers-reduced-motion`.
- Global mobile touch rules: `-webkit-tap-highlight-color: transparent`, `touch-action: manipulation`, `overscroll-behavior-y: contain`, and `min-h-dvh`.
- Forms keep `text-base sm:text-sm` inputs with explicit `inputMode`, `enterKeyHint`, and `autoComplete`; `GlassToaster` stays at top clear of `MobileBottomNav`.
- `public/sw.js` is `pawnir-shell-v3` with network-first HTML navigation and stale-while-revalidate static caching.
