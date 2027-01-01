import { NextResponse } from "next/server";
import { verifyAdminRequest, writeServerAuditLog } from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { adminActionSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) return auth.response;

  const rate = checkRateLimit(`admin-audit:${auth.user.uid}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Too many admin actions. Slow down." }, { status: 429 });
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

  try {
    const id = await writeServerAuditLog(auth.admin, auth.user, parsed.data);
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to persist audit log." }, { status: 500 });
  }
}
