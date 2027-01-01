import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getFirebaseAdmin, verifyFirebaseIdToken } from "@/lib/firebase-admin";
import { checkRateLimit } from "@/lib/rate-limit";
import { sanitizeInput, volunteerSchema } from "@/lib/validation";

export const runtime = "nodejs";

function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return request.headers.get("cf-connecting-ip") || "unknown";
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`volunteer:${ip}`, 6, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again in a minute." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = volunteerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your details and try again.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const referenceId = `VOL-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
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

  return NextResponse.json(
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
