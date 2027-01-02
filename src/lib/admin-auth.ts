import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import {
  getFirebaseAdmin,
  verifyFirebaseIdToken,
  type FirebaseAdminServices,
  type VerifiedFirebaseUser,
} from "@/lib/firebase-admin";
import { sanitizeInput } from "@/lib/validation";

const NO_STORE = { "Cache-Control": "no-store" } as const;

export function getAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS || "";
  return raw
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
}

export interface AdminCheckResult {
  isAdmin: boolean;
  role: "admin" | "member";
}

/**
 * Authoritative server-side admin verification.
 * Grants admin only when at least one trusted signal is true:
 *   1. Firebase Auth custom claim `admin === true`
 *   2. Verified email present in `process.env.ADMIN_EMAILS`
 *   3. Firestore `users/{uid}.role === "admin"`
 */
export async function checkIsAdminUser(
  admin: FirebaseAdminServices,
  user: VerifiedFirebaseUser,
): Promise<AdminCheckResult> {
  if (user.adminClaim === true) {
    return { isAdmin: true, role: "admin" };
  }

  const allowlist = getAdminEmails();
  if (
    user.emailVerified === true &&
    user.email &&
    allowlist.includes(user.email.toLowerCase())
  ) {
    return { isAdmin: true, role: "admin" };
  }

  if (user.emailVerified === true) {
    try {
      const snap = await admin.db.collection("users").doc(user.uid).get();
      if (snap.exists && snap.data()?.role === "admin") {
        return { isAdmin: true, role: "admin" };
      }
    } catch {
      // Fail closed if Firestore lookup fails
    }
  }

  return { isAdmin: false, role: "member" };
}

export type AdminAuthResult =
  | { ok: true; admin: FirebaseAdminServices; user: VerifiedFirebaseUser }
  | { ok: false; response: NextResponse };

export async function verifyAdminRequest(request: Request): Promise<AdminAuthResult> {
  const verified = await verifyFirebaseIdToken(request, { checkRevoked: true });
  if (!verified.ok) {
    if (verified.reason === "unavailable") {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Admin verification service is currently unavailable.", code: "ADMIN_UNAVAILABLE" },
          { status: 503, headers: NO_STORE },
        ),
      };
    }
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required.", code: "AUTH_REQUIRED" },
        { status: 401, headers: NO_STORE },
      ),
    };
  }

  const admin = await getFirebaseAdmin();
  if (!admin) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Admin service unavailable.", code: "ADMIN_UNAVAILABLE" },
        { status: 503, headers: NO_STORE },
      ),
    };
  }

  const roleCheck = await checkIsAdminUser(admin, verified.user);
  if (!roleCheck.isAdmin) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Forbidden: administrator access required.", code: "FORBIDDEN" },
        { status: 403, headers: NO_STORE },
      ),
    };
  }

  return { ok: true, admin, user: verified.user };
}

export interface ServerAuditPayload {
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
}

export async function writeServerAuditLog(
  admin: FirebaseAdminServices,
  actor: VerifiedFirebaseUser,
  payload: ServerAuditPayload,
): Promise<string> {
  const docRef = await admin.db.collection("admin_audit_logs").add({
    actorUid: sanitizeInput(actor.uid, 128),
    actorEmail: actor.email ? sanitizeInput(actor.email, 150) : null,
    action: sanitizeInput(payload.action, 64),
    targetCollection: sanitizeInput(payload.targetCollection, 64),
    targetId: sanitizeInput(payload.targetId, 128),
    summary: sanitizeInput(payload.summary, 400),
    createdAt: FieldValue.serverTimestamp(),
  });
  return docRef.id;
}

export const ADMIN_COLLECTIONS = [
  "volunteers",
  "reports",
  "bookings",
  "adoptions",
  "donor_requests",
  "blood_donors",
  "donations",
  "memorials",
  "users",
  "admin_audit_logs",
] as const;

export type AdminCollectionName = (typeof ADMIN_COLLECTIONS)[number];

export const ADMIN_MUTABLE_COLLECTIONS = [
  "volunteers",
  "reports",
  "bookings",
  "adoptions",
  "donor_requests",
  "donations",
  "memorials",
  "users",
] as const;

export type AdminMutableCollection = (typeof ADMIN_MUTABLE_COLLECTIONS)[number];

export const ADMIN_DELETABLE_COLLECTIONS = [
  "volunteers",
  "reports",
  "adoptions",
  "donor_requests",
  "donations",
  "memorials",
] as const;

export function serializeDocData(
  id: string,
  raw: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = { id };
  for (const [k, v] of Object.entries(raw)) {
    if (v && typeof v === "object" && "toDate" in v && typeof (v as { toDate?: unknown }).toDate === "function") {
      try {
        out[k] = (v as { toDate: () => Date }).toDate().toISOString();
      } catch {
        out[k] = null;
      }
    } else if (v instanceof Date) {
      out[k] = v.toISOString();
    } else {
      out[k] = v;
    }
  }
  return out;
}
