import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getFirebaseAdmin, verifyFirebaseIdToken } from "@/lib/firebase-admin";
import { checkRateLimit } from "@/lib/rate-limit";
import { donationPledgeSchema, sanitizeInput } from "@/lib/validation";

export const runtime = "nodejs";

function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return request.headers.get("cf-connecting-ip") || "unknown";
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`donation:${ip}`, 8, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many pledge submissions. Please wait a minute." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = donationPledgeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your pledge details and try again.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const referenceId = `PLG-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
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

  return NextResponse.json(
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
