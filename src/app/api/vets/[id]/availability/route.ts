import { z } from "zod";
import {
  apiError,
  apiJson,
  enforceUserRateLimit,
  getClientIp,
  handleRouteError,
  requireAuth,
} from "@/lib/api-utils";
import { availabilityQuerySchema } from "@/lib/validation";
import { BookingService } from "@/services/BookingService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const vetIdParamSchema = z.string().trim().min(2).max(120);

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  const limited = enforceUserRateLimit({
    bucket: "availability",
    uid: auth.user.uid,
    ip: getClientIp(request),
    maxRequests: 60,
    maxRequestsPerIp: 180,
  });
  if (limited) return limited;

  const { id } = await context.params;
  const vetIdResult = vetIdParamSchema.safeParse(id);
  if (!vetIdResult.success) {
    return apiError(400, "INVALID_INPUT", "Invalid veterinarian id.");
  }

  const { searchParams } = new URL(request.url);
  const queryResult = availabilityQuerySchema.safeParse({
    date: searchParams.get("date") ?? "",
    mode: searchParams.get("mode") ?? "",
  });
  if (!queryResult.success) {
    return apiError(
      400,
      "INVALID_INPUT",
      "Please provide a valid date (YYYY-MM-DD) and consultation mode (online or clinic).",
    );
  }

  try {
    const availability = await BookingService.getAvailability(
      vetIdResult.data,
      queryResult.data.date,
      queryResult.data.mode,
    );
    return apiJson(availability);
  } catch (error) {
    return handleRouteError(error, "vets/availability");
  }
}
