# `src/data/` — Scoped Agent Router (Layer 2)

Typed static datasets, fallback seeds, and consolidated records from **PawNir**, **Kuttawaala**, and **Catwaala**.

## Rules
- Zero fake or sequential placeholder phone numbers in veterinary directories. Only verified numbers or official DLS national vet helpline `16358` (`usesHelpline: true`).
- Preserve `legacySource: "kuttawaala" | "catwaala" | "pawnir"` on migrated records for traceability.
- Keep `data/*.json` (preserved v1 PawNir seeds) intact until Phase 1 migration scripts verify full parity in `src/data/*.ts`.

Deep spec: [`../../docs/context/consolidation-and-data.md`](../../docs/context/consolidation-and-data.md)
