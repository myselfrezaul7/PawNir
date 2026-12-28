# Design System — Liquid Glass UI v4.0 (`onemorethink.dev`)

## Core Contract
- Installed verbatim into `src/components/liquid-glass/` via `pnpm dlx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/liquid-glass.json --yes --overwrite`.
- **Never** modify, port, or simplify WebGL2 shaders or spring constants inside `src/components/liquid-glass/`.
- One shared WebGL2 context renders all glass surfaces and pauses completely when idle. Automatic plain-CSS fallback runs when WebGL2 is unavailable or `prefers-reduced-motion: reduce` is enabled.

## Visual & Theme Tokens
- **Light Mode**: Warm editorial stone canvas (`#faf9f6`), white cards (`#ffffff`), muted sand (`#f2f0eb`), ink foreground (`#111110`), muted text (`#57534e`).
- **Dark Mode**: Deep obsidian (`#09090b`), surface (`#111114`), muted (`#18181b`), crisp foreground (`#f4f4f5`), muted text (`#a1a1aa`).
- **Semantic Accents**: Verified Emerald (`#059669`), Rescue Amber (`#d97706`), Emergency Rose (`#e11d48`).
- **Typography**: `Plus Jakarta Sans` (display headings), `Geist` (UI/body), `Hind Siliguri` (Bengali script via `next/font/google`).
- **Contrast**: Every text-on-glass surface must preserve >= 4.5:1 WCAG AA contrast.

## Component-to-Feature Mapping (One Verb Each)
- `InstantSearch` (**Find**, zero-WebGL) — Homepage instant search across Vets, Shelters, Adoptions, Donors & Guides with category pills and keyboard navigation; `GlassSearch` reserved for WebGL interactive surfaces
- `GlassTabs` / `GlassTabBar` (**Travel**) — Species switcher (`All | Dogs | Cats`), 8-division bar, Mobile Bottom Nav
- `GlassDateReel` (**Spin**) — `Asia/Dhaka` vet appointment slot picker
- `GlassSlideToConfirm` (**Drag**) — Urgent Lost-Pet SOS, Blood Donor request, Booking confirm
- `GlassButton` (`type="submit"`, `material="tinted"`) (**Press / Submit**) — Standard jelly submit buttons on all forms; `GlassActionButton` is no longer used for app-wide form submits
- `GlassCard` (**Hold**) — Interactive/feature surfaces only; static list/grid cards across `/dogs`, `/cats`, `/about`, `/contact`, `/resources`, `/guides`, and banners/login use `.glass-tile gpu-card` (no static WebGL2 contexts)
- `GlassButton` / CSS frosted pills (**Press / Share**) — Primary CTAs, Copy/Call/Directions groups; header locale/theme/helpline controls use CSS frosted pill groups instead of `GlassButtonGroup`
- `GlassAccordion` (**Part**) — Unified dog & cat FAQ
- `GlassToaster` (**Arrive**) — Root notification queue (mounted once in `ThemeProvider` with `side="top"` clear of `MobileBottomNav`)

## Mobile Performance & Touch Rules
- Static `.glass-tile` surfaces drop `backdrop-filter` on mobile (`@media (hover: none), (max-width: 767px)` → `backdrop-filter: none; background: var(--surface)`) with a crisp inset highlight for 120Hz scroll; `.cv-auto` uses `contain: layout style` (no `content-visibility: auto`), `scroll-behavior: smooth` is scoped to `@media (hover: hover)`, and `.scroll-reveal` / `.scroll-reveal-visible` respect `prefers-reduced-motion`. WebGL2 glass is reserved for interactive controls.
- Global mobile touch rules: `-webkit-tap-highlight-color: transparent`, `touch-action: manipulation`, `overscroll-behavior-y: contain`, and `min-h-dvh` (avoid `100vh` jump under Android browser chrome).
- Forms keep `text-base sm:text-sm` inputs (prevent iOS/Android zoom) with explicit `inputMode`, `enterKeyHint`, and `autoComplete`; `GlassToaster` stays at top so it never collides with the floating bottom nav.
- `public/sw.js` is `pawnir-shell-v2` with stale-while-revalidate for `/`, `/offline`, icons/images, and font/static assets; header/footer render `/pawnir-logo.webp` in a `#09090b` rounded badge with compact 2-col mobile footer and `size-11` social targets.
