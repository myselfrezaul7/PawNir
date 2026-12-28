import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getFirebaseAdmin } from "@/lib/firebase-admin";
import { checkRateLimit } from "@/lib/rate-limit";
import { lostReportSchema, sanitizeInput } from "@/lib/validation";

function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return request.headers.get("cf-connecting-ip") || "unknown";
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`report:${ip}`, 8, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many reports submitted recently. Please wait a minute." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = lostReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please complete all required report fields.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const id = `rep-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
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

  // Persist to Firestore when Admin SDK is configured; never expose contactPhone in public report response.
  const admin = await getFirebaseAdmin();
  if (admin) {
    try {
      await admin.db.collection("reports").doc(id).set({
        ...publicReport,
        contactName: sanitizeInput(data.contactName, 80),
        contactPhone: sanitizeInput(data.contactPhone, 25),
        createdAt: FieldValue.serverTimestamp(),
      });
    } catch {
      // Non-fatal: still return sanitized public report for immediate UI display
    }
  }

  return NextResponse.json({ ok: true, report: publicReport }, { status: 201 });
}
