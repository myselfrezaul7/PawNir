---
name: liquid-glass-ui
description: How to use, compose, and upgrade Liquid Glass UI v4.0 (onemorethink.dev) components inside PawNir without breaking shaders or WCAG contrast.
---
# Liquid Glass UI Skill (PawNir v2)

## Rules
1. Never edit files inside `src/components/liquid-glass/`—they are vendored verbatim from `https://liquidglass.onemorethink.dev/r/liquid-glass.json`.
2. Customize only via documented props and Tailwind CSS v4 `className` utilities.
3. Import root components from `@/components/liquid-glass` and specialized ones from their module paths (`glass-search`, `glass-accordion`, `glass-toast`, `glass-date-reel`, `glass-select`, `glass-dialog`, `glass-tab-bar`, `glass-sweep`).
4. Check `docs/context/design-system-liquid-glass.md` for the one-verb-per-component map and WCAG AA (>= 4.5:1) color tokens.
5. Pass real promises into `GlassActionButton` (`onAction`) and `GlassSlideToConfirm` (`onConfirm`)—never fake timers.
6. Test both Light and Dark themes plus `prefers-reduced-motion: reduce` fallback before committing.
