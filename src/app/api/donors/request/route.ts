import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getFirebaseAdmin, verifyFirebaseIdToken } from "@/lib/firebase-admin";
import { checkRateLimit } from "@/lib/rate-limit";
import { donorRequestSchema, sanitizeInput } from "@/lib/validation";

export const runtime = "nodejs";

function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return request.headers.get("cf-connecting-ip") || "unknown";
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`donor-req:${ip}`, 8, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many donor requests. Please wait a moment and try again." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = donorRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please complete all required fields.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const referenceId = `DNR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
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
  return NextResponse.json(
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
