import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { saveAdoptionApplication } from "@/lib/adoption-pdf";
import { getFirebaseAdmin, verifyFirebaseIdToken } from "@/lib/firebase-admin";
import { checkRateLimit } from "@/lib/rate-limit";
import { adoptionApplicationSchema, sanitizeInput } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`adopt:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many applications submitted. Please wait a minute." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = adoptionApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fill in all required fields accurately." },
      { status: 400 },
    );
  }

  const id = `adp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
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

  return NextResponse.json(
    {
      id: record.id,
      status: "submitted",
      persisted,
      pdfUrl: `/api/adoptions/${record.id}/pdf`,
    },
    { status: 201 },
  );
}
