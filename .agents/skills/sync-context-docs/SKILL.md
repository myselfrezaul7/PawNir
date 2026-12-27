---
name: sync-context-docs
description: Procedure for keeping PawNir's 5-layer agent context docs synced with code changes without bloating Turn-1 token usage.
---
# Sync Context Docs Skill

## Steps
1. Keep `AGENTS.md` strictly under 150 lines—put deep details in `docs/context/*.md`, not Layer 1.
2. Keep `CLAUDE.md`, `GEMINI.md`, and `.github/copilot-instructions.md` as thin pointers to `AGENTS.md` and `PLAN.md`.
3. Update only the affected Layer 2/3 file when routes, services, collections, or data schemas change.
4. Run `pnpm verify:context` to confirm zero broken links, budget violations, or forbidden legacy files.
