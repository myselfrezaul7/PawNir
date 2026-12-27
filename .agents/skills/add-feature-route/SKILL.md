---
name: add-feature-route
description: Procedure for adding a new App Router page or API route in PawNir v2 while keeping context docs and security aligned.
---
# Add Feature Route Skill

## Steps
1. Check `PLAN.md` for the task ID and target route path (`docs/context/architecture.md`).
2. Default to a Server Component page; isolate interactive Liquid Glass UI in a `"use client"` component under `src/components/<feature>/`.
3. If calling a new external domain or image host, update `next.config.ts` CSP and `images.remotePatterns`.
4. For API mutations (`src/app/api/*`), validate inputs with Zod, verify Firebase ID tokens, and log admin actions via `AuditService`.
5. Update `docs/context/architecture.md` if the route table changes, flip the task in `PLAN.md`, and run `pnpm verify`.
