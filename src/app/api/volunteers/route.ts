import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { sanitizeInput, volunteerSchema } from "@/lib/validation";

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

  return NextResponse.json(
    {
      ok: true,
      referenceId,
      name: sanitizeInput(parsed.data.name, 100),
      role: parsed.data.role,
      message: "Thank you for joining the PawNir Rescue Squad! A district coordinator will reach out.",
    },
    { status: 201 },
  );
}
