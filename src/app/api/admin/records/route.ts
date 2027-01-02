import { FieldValue } from "firebase-admin/firestore";
import { verifyAdminRequest, writeServerAuditLog } from "@/lib/admin-auth";
import { apiError, apiJson, enforceRateLimits, readJsonBody, verifySameOrigin } from "@/lib/api-utils";
import {
  adminRecordDeleteSchema,
  adminRecordUpdateSchema,
  sanitizeInput,
} from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_STATUS: Record<string, readonly string[]> = {
  volunteers: ["pending", "contacted", "approved", "rejected"],
  reports: ["open", "reunited", "closed"],
  bookings: ["pending", "confirmed", "declined", "completed", "cancelled"],
  adoptions: ["submitted", "reviewing", "approved", "declined"],
  donor_requests: ["pending", "relayed", "accepted", "completed", "declined", "cancelled"],
  donations: ["pending", "verified", "cancelled"],
};

export async function PATCH(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const auth = await verifyAdminRequest(request);
  if (!auth.ok) return auth.response;

  const limited = enforceRateLimits([
    { key: `admin-patch:${auth.user.uid}`, maxRequests: 30, windowMs: 60_000 },
  ]);
  if (limited) return limited;

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = adminRecordUpdateSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiError(400, "INVALID_INPUT", "Invalid update payload.");
  }

  const { collection, id, status, approved, role, note } = parsed.data;
  const updateData: Record<string, unknown> = {
    updatedAt: FieldValue.serverTimestamp(),
  };
  let summary = "";

  if (collection === "memorials") {
    if (typeof approved !== "boolean") {
      return apiError(400, "INVALID_INPUT", "Boolean 'approved' field required for memorials.");
    }
    updateData.approved = approved;
    summary = approved ? `Approved memorial ${id}` : `Unpublished memorial ${id}`;
  } else if (collection === "users") {
    if (!role) {
      return apiError(400, "INVALID_INPUT", "Role field required for user updates.");
    }
    if (id === auth.user.uid && role !== "admin") {
      return apiError(400, "INVALID_INPUT", "Cannot demote your own administrator account.");
    }
    updateData.role = role;
    summary = `Set user ${id} role to ${role}`;
  } else {
    const allowed = ALLOWED_STATUS[collection] ?? [];
    if (!status || !allowed.includes(status)) {
      return apiError(
        400,
        "INVALID_INPUT",
        `Invalid status for ${collection}. Allowed: ${allowed.join(", ")}.`,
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
      return apiError(404, "NOT_FOUND", "Record not found.");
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

    return apiJson({ ok: true, id, collection, updated: updateData });
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Failed to update record.");
  }
}

export async function DELETE(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const auth = await verifyAdminRequest(request);
  if (!auth.ok) return auth.response;

  const limited = enforceRateLimits([
    { key: `admin-del:${auth.user.uid}`, maxRequests: 15, windowMs: 60_000 },
  ]);
  if (limited) return limited;

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = adminRecordDeleteSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiError(400, "INVALID_INPUT", "Invalid delete payload.");
  }

  const { collection, id, reason } = parsed.data;

  try {
    const docRef = auth.admin.db.collection(collection).doc(id);
    const snap = await docRef.get();
    if (!snap.exists) {
      return apiError(404, "NOT_FOUND", "Record not found.");
    }

    const batch = auth.admin.db.batch();
    batch.delete(docRef);
    batch.delete(auth.admin.db.collection("admin_notes").doc(`${collection}__${id}`));
    if (collection === "reports") {
      batch.delete(auth.admin.db.collection("report_contacts").doc(id));
    }
    await batch.commit();
    await writeServerAuditLog(auth.admin, auth.user, {
      action: `delete_${collection}`,
      targetCollection: collection,
      targetId: id,
      summary: reason
        ? `Deleted ${collection}/${id}: ${sanitizeInput(reason, 200)}`
        : `Deleted ${collection}/${id}`,
    });

    return apiJson({ ok: true, id, collection });
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Failed to delete record.");
  }
}
