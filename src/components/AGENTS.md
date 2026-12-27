# `src/components/` — Scoped Agent Router (Layer 2)

UI components built on **Liquid Glass UI v4.0** (`src/components/liquid-glass/`), Tailwind CSS v4, and Lucide icons.

## Rules
- **Verbatim Vendored Kit**: Never modify files under `src/components/liquid-glass/`. Customize only via props and Tailwind classes.
- Use root exports (`@/components/liquid-glass`) for `GlassButton`, `GlassActionButton`, `GlassTabs`, `GlassBadge`, `GlassSlideToConfirm`, `GlassCard`, `GlassButtonGroup`, `GlassLens`, `GlassLayer`.
- Import specialized components from their own files: `glass-search`, `glass-accordion`, `glass-toast`, `glass-date-reel`, `glass-select`, `glass-dialog`, `glass-tab-bar`, `glass-sweep`.
- Keep WCAG AA >= 4.5:1 contrast in Light (`#faf9f6`) and Dark (`#09090b`) themes.
- Lazy-load Leaflet maps and Three.js canvases (`next/dynamic` with `ssr: false`).

Deep spec: [`../../docs/context/design-system-liquid-glass.md`](../../docs/context/design-system-liquid-glass.md)
