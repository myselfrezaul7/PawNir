---
name: update-vet-directory
description: Procedure for adding, merging, or verifying veterinary clinics across Bangladesh's 64 districts in PawNir.
---
# Update Vet Directory Skill

## Checklist
1. Never add fake, guessed, or sequential placeholder phone numbers.
2. If a government district veterinary center has no verified direct phone line, set `usesHelpline: true` and display the official DLS toll-free number `16358`.
3. Include `division`, `district`, `category` (`private` | `university` | `govt` | `ngo`), `services`, and `legacySource` (`kuttawaala` | `catwaala` | `pawnir`).
4. Deduplicate against existing clinics by normalized name + district + digits-only phone.
5. Run `pnpm verify:context && pnpm typecheck` after every update.
