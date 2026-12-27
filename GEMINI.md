# Gemini Agent Instructions — PawNir

This repository uses a single source of truth for all AI agents:

1. **Read [`AGENTS.md`](AGENTS.md) first** (stack, commands, invariants, routing table).
2. **Check [`PLAN.md`](PLAN.md)** for the active task ID and "Done when" criteria.
3. Load only the scoped Layer 2 (`src/*/AGENTS.md`) or Layer 3 (`docs/context/*.md`) doc for files you touch.
4. Run `pnpm verify` before finishing and report commit SHA + push/PR status.
