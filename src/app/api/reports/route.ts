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
import { getFirebaseAdmin } from "@/lib/firebase-admin";
import { lostReportSchema, sanitizeInput } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = getClientIp(request);
  const limited = enforceRateLimits([{ key: `report:${ip}`, maxRequests: 8, windowMs: 60_000 }]);
  if (limited) return limited;

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = lostReportSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiError(400, "INVALID_INPUT", "Please complete all required report fields.");
  }

  const data = parsed.data;
  const id = generateSecureId("rpt");
  const area = sanitizeInput(data.area, 100);
  const city = sanitizeInput(data.city, 60);
  const publicReport = {
    id,
    type: data.type,
    species: data.species,
    title: sanitizeInput(data.title, 120),
    description: sanitizeInput(data.description, 1000),
    area,
    areaKey: area.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    city,
    status: "open" as const,
    sightingsCount: 1,
    createdAt: new Date().toISOString(),
  };

  // Persist non-PII alert to public `reports` and isolate reporter PII in admin-only `report_contacts`.
  let persisted = false;
  const admin = await getFirebaseAdmin();
  if (admin) {
    try {
      const batch = admin.db.batch();
      batch.set(admin.db.collection("reports").doc(id), {
        ...publicReport,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      batch.set(admin.db.collection("report_contacts").doc(id), {
        reportId: id,
        contactName: sanitizeInput(data.contactName, 80),
        contactPhone: sanitizeInput(data.contactPhone, 25),
        createdAt: FieldValue.serverTimestamp(),
      });
      await batch.commit();
      persisted = true;
    } catch (error) {
      const errorName = error instanceof Error ? error.name : typeof error;
      console.error("[api:reports] Firestore batch failed", { errorName });
    }
  }

  return apiJson({ ok: true, persisted, report: publicReport }, { status: 201 });
}
