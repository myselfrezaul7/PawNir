import { verifyAdminRequest, writeServerAuditLog } from "@/lib/admin-auth";
import { apiError, apiJson, enforceRateLimits, readJsonBody, verifySameOrigin } from "@/lib/api-utils";
import { adminActionSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const auth = await verifyAdminRequest(request);
  if (!auth.ok) return auth.response;

  const limited = enforceRateLimits([
    { key: `admin-audit:${auth.user.uid}`, maxRequests: 20, windowMs: 60_000 },
  ]);
  if (limited) return limited;

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = adminActionSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiError(400, "INVALID_INPUT", "Invalid audit entry.");
  }

  try {
    const id = await writeServerAuditLog(auth.admin, auth.user, parsed.data);
    return apiJson({ ok: true, id }, { status: 201 });
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Failed to persist audit log.");
  }
}
