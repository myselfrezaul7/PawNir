# `src/components/` — Scoped Agent Router (Layer 2)

UI components built on **Liquid Glass UI v4.0** (`src/components/liquid-glass/`), Tailwind CSS v4, and Lucide icons.

## Rules
- **Verbatim Vendored Kit**: Never modify files under `src/components/liquid-glass/`. Customize only via props and Tailwind classes.
- Use root exports (`@/components/liquid-glass`) for `GlassButton`, `GlassActionButton`, `GlassTabs`, `GlassBadge`, `GlassSlideToConfirm`, `GlassCard`, `GlassButtonGroup`, `GlassLens`, `GlassLayer`.
- Import specialized components from their own files: `glass-search`, `glass-accordion`, `glass-toast`, `glass-date-reel`, `glass-select`, `glass-dialog`, `glass-tab-bar`, `glass-sweep`.
- Keep WCAG AA >= 4.5:1 contrast in Light (`#faf9f6`) and Dark (`#09090b`) themes.
- Use `.glass-tile gpu-card` for static cards/grids and reserve WebGL2 glass for interactive controls; keep mobile inputs `text-base sm:text-sm`, `min-h-dvh`, and `env(safe-area-inset-bottom)` clearance.
- Lazy-load Leaflet maps, Three.js canvases, and Firebase-dependent dialogs (`next/dynamic` with `ssr: false` where browser-only).

Deep spec: [`../../docs/context/design-system-liquid-glass.md`](../../docs/context/design-system-liquid-glass.md)
