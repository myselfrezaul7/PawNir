# Consolidation & Data Migration (`kuttawaala.com` + `catwaala.com` → PawNir)

## Source Repositories & Preserved Seeds
- **`myselfrezaul7/kuttawaala`**: 118 verified BD vet clinics (`src/data/vets.ts`), `dogs.ts`, `resources.ts` (`new-dog-checklist`, `desi-dog-diet-guide`, `emergency-vet-list`), `quiz.ts`, `adSlots.ts`, `BeforeAfterSlider.tsx`, `SuccessStories.tsx`, 17K+ FB Group & 80K+ Page bridges.
- **`myselfrezaul7/catwaala`**: 101 verified BD vet clinics (`src/data/vets.ts`), `cats.ts`, `memorials.ts`, `posts.ts`, `resources.ts` (`new-kitten-checklist`, `cat-nutrition-guide`, `local-vet-directory`), `quiz.ts`, 450K+ FB Community bridge.
- **`PawNir` preserved seeds (`data/*.json`)**: `portal_vets.json` (bookable slots), `adoption_listings.json`, `donors.json`, `fosters.json`, `lost_reports.json`, `reviews.json`.

## Verified Merge Result (`scripts/merge-vets.mjs` → `src/data/vets.ts`)
- **Total unique verified clinics**: `145` (from `118` Kuttawaala + `101` Catwaala + `4` PawNir bookable)
- **Districts covered**: `64 / 64` across all `8` divisions (`Dhaka: 49`, `Chattogram: 25`, `Khulna: 17`, `Rajshahi: 15`, `Barishal: 13`, `Sylhet: 10`, `Rangpur: 10`, `Mymensingh: 6`)
- **24/7 & Emergency centers**: `22` · **Bookable partner clinics**: `4` · **National Helpline**: `16358`
- **Map coordinates**: `src/data/district-coordinates.ts` maps all 64 districts to approximate district centers from `open-admin-data/bangladesh-administrative-divisions` (CC-BY-4.0); UI must label markers as approximate district locations, never exact clinic GPS.
- **Bookable partner mapping**: `src/data/bookable-vets.ts` enriches `data/portal_vets.json` (schedules, modes, fees) and maps legacy IDs to consolidated `vets.ts` IDs (e.g., `vet-nusrat-jahan` → `vet-dhaka-pawfect-veterinary-clinic-vet-nusrat-jahan`); do not hand-edit generated `vets.ts`.

## Deduplication Rules (Phase 1 `P1-01`)
1. Normalize clinic name (lowercase, strip punctuation/branch words) + district + normalized digits-only phone.
2. Merge overlapping services, hours, ratings, and verification badges; keep highest-quality Google Maps URL and website.
3. Preserve university teaching hospitals (CVASU, BAU, SAU Dhaka, SAU Sylhet, HSTU Dinajpur, RU, PSTU Barishal) and Obhoyaronno NGO.
4. Enforce zero synthetic/placeholder phones; government centers without direct lines must set `usesHelpline: true` and display DLS toll-free `16358`.

## Permanent 301 Redirect Map (Phase 6 Sunset)
Deploy on `kuttawaala.com` and `catwaala.com` Vercel configs after soft launch:

| Legacy Path | Target on `pawnir.com` |
| :--- | :--- |
| `/` | `https://pawnir.com/?from=kuttawaala` (or `catwaala`) |
| `/find-vet` | `https://pawnir.com/vets` |
| `/adopt` | `https://pawnir.com/adopt?species=dog` (or `cat`) |
| `/adopt/:id` | `https://pawnir.com/adopt/:id` |
| `/adoption-form` | `https://pawnir.com/adoption-form` |
| `/report` | `https://pawnir.com/report?species=dog` (or `cat`) |
| `/memorial` | `https://pawnir.com/memorial` |
| `/faq` | `https://pawnir.com/faq` |
| `/quiz` | `https://pawnir.com/quiz` |
| `/donate` | `https://pawnir.com/donate` |
| `/volunteer` | `https://pawnir.com/volunteer` |
| `/community` | `https://pawnir.com/community` |
| `/resources/:slug` | `https://pawnir.com/resources/:slug` |
