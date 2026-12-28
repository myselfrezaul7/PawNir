import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getFirebaseAdmin, verifyFirebaseIdToken } from "@/lib/firebase-admin";
import { checkRateLimit } from "@/lib/rate-limit";
import { adminActionSchema, sanitizeInput } from "@/lib/validation";

function getAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS || "";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function POST(request: Request) {
  const verified = await verifyFirebaseIdToken(request);
  if (!verified.ok) {
    if (verified.reason === "unavailable") {
      return NextResponse.json(
        { error: "Admin verification service is currently unavailable." },
        { status: 503 },
      );
    }
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const rate = checkRateLimit(`admin-audit:${verified.user.uid}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Too many admin actions. Slow down." }, { status: 429 });
  }

  const admin = await getFirebaseAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin service unavailable." }, { status: 503 });
  }

  const allowlist = getAdminEmails();
  let isAdmin = Boolean(verified.user.email && allowlist.includes(verified.user.email.toLowerCase()));

  if (!isAdmin) {
    try {
      const userRecord = await admin.auth.getUser(verified.user.uid);
      isAdmin = userRecord.customClaims?.admin === true;
    } catch {
      isAdmin = false;
    }
  }

  if (!isAdmin) {
    return NextResponse.json({ error: "Forbidden: admin role required." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = adminActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid audit entry.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const entry = {
    actorUid: sanitizeInput(verified.user.uid, 128),
    actorEmail: verified.user.email ? sanitizeInput(verified.user.email, 150) : null,
    action: sanitizeInput(parsed.data.action, 64),
    targetCollection: sanitizeInput(parsed.data.targetCollection, 64),
    targetId: sanitizeInput(parsed.data.targetId, 128),
    summary: sanitizeInput(parsed.data.summary, 400),
    createdAt: FieldValue.serverTimestamp(),
  };

  try {
    const docRef = await admin.db.collection("admin_audit_logs").add(entry);
    return NextResponse.json({ ok: true, id: docRef.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to persist audit log." }, { status: 500 });
  }
}
