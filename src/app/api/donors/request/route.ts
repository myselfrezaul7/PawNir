import { FieldValue } from "firebase-admin/firestore";
import {
  apiError,
  apiJson,
  enforceRateLimits,
  generateSecureId,
  getClientIp,
  readJsonBody,
  verifySameOrigin,
} from "@/lib/api-utils";
import { getFirebaseAdmin, verifyFirebaseIdToken } from "@/lib/firebase-admin";
import { donorRequestSchema, sanitizeInput } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = getClientIp(request);
  const limited = enforceRateLimits([{ key: `donor-req:${ip}`, maxRequests: 8, windowMs: 60_000 }]);
  if (limited) return limited;

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = donorRequestSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiError(400, "INVALID_INPUT", "Please complete all required fields.");
  }

  const data = parsed.data;
  const referenceId = generateSecureId("DNR");
  const donorId = sanitizeInput(data.donorId, 120);
  const clinicArea = sanitizeInput(data.clinicArea, 120);
  const neededBloodType = sanitizeInput(data.neededBloodType, 40);
  const message = sanitizeInput(data.message, 500);

  let requesterUid: string | null = null;
  if (request.headers.get("authorization")) {
    const authRes = await verifyFirebaseIdToken(request);
    if (authRes.ok) requesterUid = authRes.user.uid;
  }

  let persisted = false;
  const admin = await getFirebaseAdmin();
  if (admin) {
    try {
      await admin.db.collection("donor_requests").doc(referenceId).set({
        referenceId,
        requesterUid,
        donorId,
        species: data.species,
        neededBloodType,
        clinicArea,
        urgency: data.urgency,
        message,
        status: "pending",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      persisted = true;
    } catch {
      // Non-fatal fallback when Firestore isn't configured yet
    }
  }

  // Privacy invariant: Never return raw donor phone numbers from this endpoint.
  // Connection is mediated via PawNir coordinator/consent flow.
  return apiJson(
    {
      ok: true,
      referenceId,
      persisted,
      donorId,
      urgency: data.urgency,
      clinicArea,
      message:
        "Consent request logged. Our team will relay your clinic details to the donor owner without exposing private contact numbers.",
    },
    { status: 201 },
  );
}
