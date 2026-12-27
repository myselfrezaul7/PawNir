# `src/services/` — Scoped Agent Router (Layer 2)

Firebase data access layer, booking conflict guards, blood donor consent requests, and audit logging.

## Rules
- All user-initiated mutations must sanitize strings, validate via Zod (`src/lib/validation.ts`), and pass rate limiting (`src/lib/rate-limit.ts`).
- Every admin mutation must record an audit entry via `AuditService.logAdminAction`.
- Never return raw donor phone numbers in public queries; expose only consent-mediated request flows.
- Never claim payment or external call success when `PAYMENT_PROVIDER` / `CALL_PROVIDER` is unconfigured.

Deep spec: [`../../docs/context/security-and-firebase.md`](../../docs/context/security-and-firebase.md)
