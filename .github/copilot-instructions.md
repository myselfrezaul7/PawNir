# GitHub Copilot Instructions — PawNir

Follow [`AGENTS.md`](../AGENTS.md) (invariants, verification commands, routing table) and [`PLAN.md`](../PLAN.md) (active task IDs and acceptance checks).

Key rules:
- Use `pnpm` only (`pnpm verify` runs context check + typecheck + lint + build).
- Keep `src/components/liquid-glass/` verbatim; customize only via props and classes.
- Never fabricate vet phone numbers (use verified numbers or DLS `16358`).
- Never commit secrets, `.env.local`, or unrelated analytics/CV files.
