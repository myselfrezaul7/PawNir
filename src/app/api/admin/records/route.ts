import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { verifyAdminRequest, writeServerAuditLog } from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  adminRecordDeleteSchema,
  adminRecordUpdateSchema,
  sanitizeInput,
} from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" } as const;

const ALLOWED_STATUS: Record<string, readonly string[]> = {
  volunteers: ["pending", "contacted", "approved", "rejected"],
  reports: ["open", "reunited", "closed"],
  bookings: ["pending", "confirmed", "declined", "completed", "cancelled"],
  adoptions: ["submitted", "reviewing", "approved", "declined"],
  donor_requests: ["pending", "relayed", "accepted", "completed", "declined", "cancelled"],
  donations: ["pending", "verified", "cancelled"],
};

export async function PATCH(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) return auth.response;

  const rate = checkRateLimit(`admin-patch:${auth.user.uid}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many admin updates. Slow down." },
      { status: 429, headers: NO_STORE },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400, headers: NO_STORE });
  }

  const parsed = adminRecordUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid update payload.", issues: parsed.error.flatten().fieldErrors },
      { status: 400, headers: NO_STORE },
    );
  }

  const { collection, id, status, approved, role, note } = parsed.data;
  const updateData: Record<string, unknown> = {
    updatedAt: FieldValue.serverTimestamp(),
  };
  let summary = "";

  if (collection === "memorials") {
    if (typeof approved !== "boolean") {
      return NextResponse.json(
        { error: "Boolean 'approved' field required for memorials." },
        { status: 400, headers: NO_STORE },
      );
    }
    updateData.approved = approved;
    summary = approved ? `Approved memorial ${id}` : `Unpublished memorial ${id}`;
  } else if (collection === "users") {
    if (!role) {
      return NextResponse.json(
        { error: "Role field required for user updates." },
        { status: 400, headers: NO_STORE },
      );
    }
    if (id === auth.user.uid && role !== "admin") {
      return NextResponse.json(
        { error: "Cannot demote your own administrator account." },
        { status: 400, headers: NO_STORE },
      );
    }
    updateData.role = role;
    summary = `Set user ${id} role to ${role}`;
  } else {
    const allowed = ALLOWED_STATUS[collection] ?? [];
    if (!status || !allowed.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status for ${collection}. Allowed: ${allowed.join(", ")}.` },
        { status: 400, headers: NO_STORE },
      );
    }
    updateData.status = status;
    summary = `Updated ${collection}/${id} status to ${status}`;
  }

  const cleanNote = note ? sanitizeInput(note, 300) : "";

  try {
    const docRef = auth.admin.db.collection(collection).doc(id);
    const snap = await docRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Record not found." }, { status: 404, headers: NO_STORE });
    }

    await docRef.set(updateData, { merge: true });
    if (cleanNote) {
      // Keep internal operator notes isolated in admin-only collection (never on public/user docs).
      await auth.admin.db.collection("admin_notes").doc(`${collection}__${id}`).set(
        {
          targetCollection: collection,
          targetId: id,
          note: cleanNote,
          updatedByUid: auth.user.uid,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
    }
    await writeServerAuditLog(auth.admin, auth.user, {
      action: `update_${collection}`,
      targetCollection: collection,
      targetId: id,
      summary,
    });

    return NextResponse.json({ ok: true, id, collection, updated: updateData }, { status: 200, headers: NO_STORE });
  } catch {
    return NextResponse.json(
      { error: "Failed to update record." },
      { status: 500, headers: NO_STORE },
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) return auth.response;

  const rate = checkRateLimit(`admin-del:${auth.user.uid}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many delete actions. Slow down." },
      { status: 429, headers: NO_STORE },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400, headers: NO_STORE });
  }

  const parsed = adminRecordDeleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid delete payload." },
      { status: 400, headers: NO_STORE },
    );
  }

  const { collection, id, reason } = parsed.data;

  try {
    const docRef = auth.admin.db.collection(collection).doc(id);
    const snap = await docRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Record not found." }, { status: 404, headers: NO_STORE });
    }

    await docRef.delete();
    await writeServerAuditLog(auth.admin, auth.user, {
      action: `delete_${collection}`,
      targetCollection: collection,
      targetId: id,
      summary: reason
        ? `Deleted ${collection}/${id}: ${sanitizeInput(reason, 200)}`
        : `Deleted ${collection}/${id}`,
    });

    return NextResponse.json({ ok: true, id, collection }, { status: 200, headers: NO_STORE });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete record." },
      { status: 500, headers: NO_STORE },
    );
  }
}
