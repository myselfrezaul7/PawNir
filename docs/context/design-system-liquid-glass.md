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
- `GlassSearch` (**Find**) — Hero & `⌘K` multi-layer search (Vets, Adoptions, Donors, Alerts, Guides)
- `GlassTabs` / `GlassTabBar` (**Travel**) — Species switcher (`All | Dogs | Cats`), 8-division bar, Mobile Bottom Nav
- `GlassDateReel` (**Spin**) — `Asia/Dhaka` vet appointment slot picker
- `GlassSlideToConfirm` (**Drag**) — Urgent Lost-Pet SOS, Blood Donor request, Booking confirm
- `GlassActionButton` + `sweepPage` (**Merge / Turn**) — Async form submits + one signature app-wide transition
- `GlassCard` (**Hold**) — Vet cards, adoption profiles, donor cards, memorial tributes
- `GlassButton` / `GlassButtonGroup` (**Press / Share**) — Primary CTAs, Copy/Call/Directions groups
- `GlassAccordion` (**Part**) — Unified dog & cat FAQ
- `GlassToaster` (**Arrive**) — Root notification queue (mounted once in `ThemeProvider`)
