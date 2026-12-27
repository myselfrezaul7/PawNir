# PawNir — Bangladesh's Unified Animal Safety & Care Network

**PawNir** (`pawnir.com`) consolidates **Kuttawaala** (dog rescue community) and **Catwaala** (cat rescue community) into one flagship platform for Bangladesh: verified 64-district veterinary care & booking, dog/cat adoption, live lost & found alerts, pet blood donor registry, verified foster homes, care guides, FAQs, matchmaker quiz, and the Rainbow Bridge Memorial Wall.

## Stack

- **Framework**: Next.js 16 (App Router) · React 19 · TypeScript (`strict`)
- **Design System**: Tailwind CSS v4 · **Liquid Glass UI v4.0** (`onemorethink.dev`, WebGL2 with automatic CSS fallback)
- **Backend**: Firebase (Auth, Firestore, Storage, Remote Config) · Next.js Route Handlers (`/api/*`)
- **Hosting**: **Cloudflare Workers** (`@opennextjs/cloudflare`, Dhaka/Singapore edge PoPs + Capacitor / TWA Android PWA readiness)
- **Package Manager**: `pnpm`

## Quick Start

```bash
pnpm install --frozen-lockfile
pnpm prepare:hooks
pnpm dev
```

Open <http://localhost:3000>.

## Verification Commands

| Command | Purpose |
| :--- | :--- |
| `pnpm dev` | Local Next.js dev server |
| `pnpm verify:context` | Check 5-layer agent context docs, links, budgets & repo hygiene |
| `pnpm typecheck` | Strict TypeScript check (`tsc --noEmit`) |
| `pnpm lint` | ESLint 9 check (vendored Liquid Glass files excluded) |
| `pnpm build` | Production Next.js build |
| `pnpm verify` | Run all four checks in sequence |

## Working with AI Agents (Cross-Platform)

This repository uses a **5-layer progressive-disclosure context system** so any developer or AI coding agent (Antigravity, Claude Code, Cursor, Codex, GitHub Copilot) can continue cleanly with minimal token waste:

1. Start at [`AGENTS.md`](AGENTS.md) (Turn-1 router, invariants, commands).
2. Check [`PLAN.md`](PLAN.md) for the active task ID and "Done when" criteria.
3. Load only the scoped Layer 2 router (`src/*/AGENTS.md`) or Layer 3 spec (`docs/context/*.md`) for the subsystem you are editing.
4. Legacy Node.js monolith (`v1`) is preserved on branch `legacy-node-v1`.

## PawNir Ecosystem Links

- **PetBhai.com** — Official e-commerce partner for pet nutrition & essentials (external link; no in-app retail checkout).
- **Kuttawaala** & **Catwaala** — Uniting under PawNir (phased 301 redirect sunset tracked in `PLAN.md`).
