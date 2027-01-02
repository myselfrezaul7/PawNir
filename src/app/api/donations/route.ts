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
import { donationPledgeSchema, sanitizeInput } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = getClientIp(request);
  const limited = enforceRateLimits([{ key: `donation:${ip}`, maxRequests: 8, windowMs: 60_000 }]);
  if (limited) return limited;

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = donationPledgeSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiError(400, "INVALID_INPUT", "Please check your pledge details and try again.");
  }

  const data = parsed.data;
  const referenceId = generateSecureId("PLG");
  const donorName = sanitizeInput(data.donorName, 100);
  const email = sanitizeInput(data.email, 150);
  const phone = data.phone ? sanitizeInput(data.phone, 25) : "";
  const note = data.note ? sanitizeInput(data.note, 400) : "";

  let ownerId: string | null = null;
  if (request.headers.get("authorization")) {
    const authRes = await verifyFirebaseIdToken(request);
    if (authRes.ok) ownerId = authRes.user.uid;
  }

  const mappedFund = data.fund === "dog" ? "dogs" : data.fund === "cat" ? "cats" : "general";

  let persisted = false;
  const admin = await getFirebaseAdmin();
  if (admin) {
    try {
      await admin.db.collection("donations").doc(referenceId).set({
        referenceId,
        ownerId,
        fund: mappedFund,
        amountBdt: data.amountBdt,
        donorName,
        email,
        phone,
        note,
        status: "pending",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      persisted = true;
    } catch {
      // Graceful fallback if Firestore isn't configured yet
    }
  }

  return apiJson(
    {
      ok: true,
      referenceId,
      persisted,
      fund: mappedFund,
      amountBdt: data.amountBdt,
      status: "pending",
    },
    { status: 201 },
  );
}
