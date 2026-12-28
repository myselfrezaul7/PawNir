# PawNir — Turn-1 Agent Context (Layer 1)

**PawNir** (`https://pawnir.com`) is Bangladesh's unified animal safety, veterinary care, rescue, adoption, blood donor, foster, and community platform—consolidating **Kuttawaala** (dogs) and **Catwaala** (cats) under one flagship brand.

- **Stack**: Next.js 16 (App Router, `src/`), React 19, TypeScript (`strict`, `@/*` alias), Tailwind CSS v4, **Liquid Glass UI v4.0** (`onemorethink.dev`, WebGL2 + CSS fallback), Firebase (Auth, Firestore, Storage, Remote Config), **Cloudflare Workers** (`@opennextjs/cloudflare`).
- **Package Manager**: `pnpm` only (never mix `npm` / `yarn` lockfiles).
- **Legacy Archive**: Vanilla Node.js monolith (`v1`) is preserved on branch `legacy-node-v1`.

## Verification Commands

| Command | Purpose |
| :--- | :--- |
| `pnpm dev` | Local Next.js dev server (`http://localhost:3000`) |
| `pnpm verify:context` | Check 5-layer docs, links, line budgets & repo hygiene |
| `pnpm typecheck` | Strict TypeScript check (`tsc --noEmit`) |
| `pnpm lint` | ESLint 9 check (vendored `src/components/liquid-glass/**` ignored) |
| `pnpm build` | Production Next.js build |
| `pnpm verify` | Run `verify:context` + `typecheck` + `lint` + `build` |
| `pnpm preview:cf` | Build & preview locally on Cloudflare Workers (`workerd`) |
| `pnpm deploy:cf` | Build & deploy to Cloudflare Workers (`wrangler`) |
| `pnpm prepare:hooks` | Enable `.githooks/pre-commit` drift guard |

## Non-Negotiable Invariants

1. **Liquid Glass Verbatim Rule**: `src/components/liquid-glass/` is copied verbatim from `onemorethink.dev` (`bilalgursen/liquid-glass`). Never rewrite, simplify, or tune shader/engine constants; customize only through documented props and Tailwind classes. Use [`GlassLinkButton`](src/components/shared/GlassLinkButton.tsx) when rendering `GlassButton` links from Server Components to avoid React 19 `React.Children.only` RSC errors.
2. **Data Integrity (Vets)**: Zero fake or sequential placeholder phone numbers. Only verified numbers or official DLS national vet helpline `16358` (`usesHelpline: true`).
3. **Security & Validation**: Default-deny `firestore.rules` & `storage.rules`; sanitize and Zod-validate all user writes; enforce rate limiting; log admin mutations via `AuditService`; never weaken `next.config.ts` CSP headers or commit secrets/`.env.local`.
4. **Mobile-First, 120Hz/VRR & WCAG AA**: Zero horizontal overflow at `360px+`; >= 44px touch targets; floating `GlassTabBar` mobile nav (`MobileBottomNav.tsx`); reserve WebGL2 glass for interactive controls and use `.gpu-card` + `.cv-auto` + RAF-throttled CSS vars for static grids/sliders; maintain >= 4.5:1 contrast across Light (`#faf9f6`) and Dark (`#09090b`); respect `prefers-reduced-motion`; never pair `transition-all` with animated transforms.
5. **Brand & Public Copy Truthfulness**: PetBhai.com is an external e-commerce partner (never claim in-app retail checkout). Never show internal developer labels (`"Phase X"`, `"Build Roadmap"`, `"Queued"`, `"v2.0"`) in public UI—keep roadmaps exclusively inside `PLAN.md`.
6. **Repo Hygiene**: Zero unrelated analytics or personal CV/resume files. Keep PawNir 100% focused on animal welfare.
7. **Anti-Drift & Reporting**: After changing routes, services, collections, vet data, or env vars, update only the affected context doc and run `pnpm verify:context`. Always report commit SHA and push/PR status at task end.

## Progressive-Disclosure Routing Table (Load On Demand)

Load deeper layers **only** for the subsystem you are editing to minimize token waste:

| Task Scope | Layer 2 (Scoped) | Layer 3 (Deep Spec) |
| :--- | :--- | :--- |
| Active roadmap, task IDs, acceptance checks | [`PLAN.md`](PLAN.md) | — |
| App Router pages, layouts, API routes, CSP, SEO | [`src/app/AGENTS.md`](src/app/AGENTS.md) | [`docs/context/architecture.md`](docs/context/architecture.md) |
| Cloudflare Workers deploy & Edge 301 redirects | — | [`docs/context/cloudflare-deploy-and-redirects.md`](docs/context/cloudflare-deploy-and-redirects.md) |
| UI components, Liquid Glass, themes, i18n, perf | [`src/components/AGENTS.md`](src/components/AGENTS.md) | [`docs/context/design-system-liquid-glass.md`](docs/context/design-system-liquid-glass.md) |
| Firebase services, rules, validation, auth | [`src/services/AGENTS.md`](src/services/AGENTS.md) | [`docs/context/security-and-firebase.md`](docs/context/security-and-firebase.md) |
| 64-district vets, Kuttawaala/Catwaala migration | [`src/data/AGENTS.md`](src/data/AGENTS.md) | [`docs/context/consolidation-and-data.md`](docs/context/consolidation-and-data.md) |

## Layer 4 Procedural Skills (`.agents/skills/`)

- Installing/using Liquid Glass UI → [`.agents/skills/liquid-glass-ui/SKILL.md`](.agents/skills/liquid-glass-ui/SKILL.md)
- Adding/verifying veterinary clinics → [`.agents/skills/update-vet-directory/SKILL.md`](.agents/skills/update-vet-directory/SKILL.md)
- Creating a new route or feature → [`.agents/skills/add-feature-route/SKILL.md`](.agents/skills/add-feature-route/SKILL.md)
- Syncing docs after structural edits → [`.agents/skills/sync-context-docs/SKILL.md`](.agents/skills/sync-context-docs/SKILL.md)

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
