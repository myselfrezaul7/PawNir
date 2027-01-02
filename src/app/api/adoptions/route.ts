import { FieldValue } from "firebase-admin/firestore";
import { createAdoptionPdfToken, saveAdoptionApplication } from "@/lib/adoption-pdf";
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
import { adoptionApplicationSchema, sanitizeInput } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const originError = verifySameOrigin(req);
  if (originError) return originError;

  const ip = getClientIp(req);
  const limited = enforceRateLimits([{ key: `adopt:${ip}`, maxRequests: 8, windowMs: 60_000 }]);
  if (limited) return limited;

  const body = await readJsonBody(req);
  if (!body.ok) return body.response;

  const parsed = adoptionApplicationSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiError(400, "INVALID_INPUT", "Please fill in all required fields accurately.");
  }

  const id = generateSecureId("adp");
  const record = {
    id,
    animalId: sanitizeInput(parsed.data.animalId, 120),
    applicantName: sanitizeInput(parsed.data.applicantName, 100),
    phone: sanitizeInput(parsed.data.phone, 25),
    area: sanitizeInput(parsed.data.area, 120),
    hasPriorPets: parsed.data.hasPriorPets,
    hasNettedWindows: parsed.data.hasNettedWindows,
    notes: parsed.data.notes ? sanitizeInput(parsed.data.notes, 800) : undefined,
    createdAt: new Date().toISOString(),
  };

  saveAdoptionApplication(record);

  let applicantUid: string | null = null;
  if (req.headers.get("authorization")) {
    const authRes = await verifyFirebaseIdToken(req);
    if (authRes.ok) applicantUid = authRes.user.uid;
  }

  let persisted = false;
  const admin = await getFirebaseAdmin();
  if (admin) {
    try {
      await admin.db.collection("adoptions").doc(id).set({
        id,
        applicantUid,
        animalId: record.animalId,
        applicantName: record.applicantName,
        phone: record.phone,
        area: record.area,
        hasPriorPets: record.hasPriorPets,
        hasNettedWindows: typeof record.hasNettedWindows === "boolean" ? record.hasNettedWindows : null,
        notes: record.notes ?? "",
        status: "submitted",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      persisted = true;
    } catch {
      // Keep PDF generation working cleanly even when Firestore isn't configured yet
    }
  }

  const token = createAdoptionPdfToken(record.id);
  return apiJson(
    {
      id: record.id,
      status: "submitted",
      persisted,
      pdfUrl: `/api/adoptions/${encodeURIComponent(record.id)}/pdf?token=${encodeURIComponent(token)}`,
    },
    { status: 201 },
  );
}
