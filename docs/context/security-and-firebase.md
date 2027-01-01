# Security & Firebase Architecture — PawNir v2

## Unified Firestore Collections
`users`, `vets`, `animals` (unified dogs + cats with `species`), `adoptions`, `bookings`, `booking_slots` (server-only slot locks), `blood_donors`, `donor_requests`, `fosters`, `foster_reviews`, `reports`, `alert_subscriptions`, `memorials`, `volunteers`, `donations`, `notifications`, `site_config`, `admin_audit_logs`.

## Security Invariants
1. **Default-Deny Rules**: Both `firestore.rules` and `storage.rules` must end with explicit `allow read, write: if false;`.
2. **Audit Gate**: Before deploying Firestore rules, audit via `firebase-rules-auditor` and require score >= 4/5.
3. **Owner & Privacy Controls**:
   - `blood_donors`: Public reads expose only blood type, species, weight, approximate area, and verification badge — never exact phone numbers or street addresses.
   - `bookings`: Server-authoritative writes only — `firestore.rules` denies all client create/update/delete; `/api/bookings` verifies Firebase ID tokens via Admin SDK, validates Zod/sanitizes input, rate-limits, and rejects duplicate vet/date/time conflicts transactionally using deterministic `booking_slots` lock docs plus an active-booking equality query (`BookingService`). `booking_slots` is denied to all clients. Missing/invalid Admin credentials fail closed with `503 BOOKING_UNAVAILABLE`; clients read their own bookings only. Cancellation is owner-only via `PATCH /api/bookings/[id]` for `pending`/`confirmed` bookings; ownership failures return `404` to avoid ID disclosure.
   - `foster_reviews`: Publishable only after an operator verifies a completed foster request.
4. **Input Safety**: Validate all user payloads with Zod (`src/lib/validation.ts`), strip HTML/control characters, restrict URLs to `http:`/`https:`, and rate-limit mutations.
5. **Secrets**: Keep `FIREBASE_ADMIN_*`, `ADMIN_EMAILS`, `RECAPTCHA_SECRET_KEY`, and `WEB3FORMS_ACCESS_KEY` strictly server-side (never prefix with `NEXT_PUBLIC_`). Never commit `.env.local`.
6. **Lazy Client SDK**: `AuthContext` dynamically imports `firebase/auth` and `firebase/firestore` only when `isFirebaseConfigured()` is true or on sign-in/profile sync; lightweight config checks live in `src/lib/firebase-config.ts` so anonymous route bundles stay free of Firebase SDK chunks.
7. **Free Data Stack & Cloudflare Workers REST Transport ($0/month)**: Server APIs (`/api/volunteers`, `/api/reports`, `/api/adoptions`, `/api/donors/request`, `/api/donations`, `/api/bookings`) use `pawnir-99` Firebase Spark Free Tier (50K reads/day, 20K writes/day, 1 GiB) via `initializeFirestore(app, { preferRest: true })` so Admin SDK works over HTTPS in Cloudflare Workers (`workerd`).
8. **Admin Console & CSV/JSON Exports**: `/admin` and `/api/admin/{me,data,records,export,audit}` fail closed (`401`/`403`/`503`) via `verifyAdminRequest` (`src/lib/admin-auth.ts`), requiring verified ID token + `admin` claim, verified `ADMIN_EMAILS`, or `users/{uid}.role === "admin"`. Every admin mutation and export logs an immutable `admin_audit_logs` record. CSV exports prepend UTF-8 BOM and neutralize spreadsheet formula injection (`=`, `+`, `-`, `@`). Bootstrap additional admins via `scripts/setup-admin.mjs`.
