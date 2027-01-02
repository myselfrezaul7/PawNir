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
import { sanitizeInput, volunteerSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = getClientIp(request);
  const limited = enforceRateLimits([{ key: `volunteer:${ip}`, maxRequests: 6, windowMs: 60_000 }]);
  if (limited) return limited;

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = volunteerSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiError(400, "INVALID_INPUT", "Please check your details and try again.");
  }

  const referenceId = generateSecureId("VOL");
  const name = sanitizeInput(parsed.data.name, 100);
  const email = sanitizeInput(parsed.data.email, 150);
  const phone = sanitizeInput(parsed.data.phone, 25);
  const area = sanitizeInput(parsed.data.area || "Dhaka", 100);
  const message = parsed.data.message ? sanitizeInput(parsed.data.message, 600) : "";

  let ownerId: string | null = null;
  if (request.headers.get("authorization")) {
    const authRes = await verifyFirebaseIdToken(request);
    if (authRes.ok) ownerId = authRes.user.uid;
  }

  let persisted = false;
  const admin = await getFirebaseAdmin();
  if (admin) {
    try {
      await admin.db.collection("volunteers").doc(referenceId).set({
        referenceId,
        ownerId,
        name,
        email,
        phone,
        area,
        role: parsed.data.role,
        message,
        status: "pending",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      persisted = true;
    } catch {
      // Graceful fallback when Firestore API/credentials aren't yet active
    }
  }

  // Optional non-blocking Web3Forms notification when configured
  const web3Key = process.env.WEB3FORMS_ACCESS_KEY?.trim();
  if (web3Key) {
    void fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        access_key: web3Key,
        subject: `PawNir Volunteer: ${name} (${parsed.data.role})`,
        from_name: "PawNir Volunteer Desk",
        referenceId,
        name,
        email,
        phone,
        area,
        role: parsed.data.role,
        message,
      }),
    }).catch(() => {});
  }

  return apiJson(
    {
      ok: true,
      referenceId,
      persisted,
      name,
      role: parsed.data.role,
      area,
      message: "Thank you for joining the PawNir Rescue Squad! A district coordinator will reach out.",
    },
    { status: 201 },
  );
}
