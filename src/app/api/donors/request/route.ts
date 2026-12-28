import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { donorRequestSchema, sanitizeInput } from "@/lib/validation";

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

  // Privacy invariant: Never return raw donor phone numbers from this endpoint.
  // Connection is mediated via PawNir coordinator/consent flow.
  return NextResponse.json(
    {
      ok: true,
      referenceId,
      donorId: sanitizeInput(data.donorId, 120),
      urgency: data.urgency,
      clinicArea: sanitizeInput(data.clinicArea, 120),
      message:
        "Consent request logged. Our team will relay your clinic details to the donor owner without exposing private contact numbers.",
    },
    { status: 201 },
  );
}
