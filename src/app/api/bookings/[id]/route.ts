import {
  apiError,
  apiJson,
  enforceUserRateLimit,
  getClientIp,
  handleRouteError,
  readJsonBody,
  requireAuth,
  verifySameOrigin,
} from "@/lib/api-utils";
import { bookingCancelSchema, bookingIdSchema } from "@/lib/validation";
import { BookingService } from "@/services/BookingService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  const limited = enforceUserRateLimit({
    bucket: "cancel",
    uid: auth.user.uid,
    ip: getClientIp(request),
    maxRequests: 10,
    maxRequestsPerIp: 40,
  });
  if (limited) return limited;

  const { id } = await context.params;
  const idResult = bookingIdSchema.safeParse(id);
  if (!idResult.success) {
    return apiError(400, "INVALID_INPUT", "Invalid booking id.");
  }

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = bookingCancelSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiError(400, "INVALID_INPUT", "Unsupported booking update. Only cancellation is allowed.");
  }

  try {
    const booking = await BookingService.cancelBooking(auth.user.uid, idResult.data);
    return apiJson({ booking });
  } catch (error) {
    return handleRouteError(error, "bookings/cancel");
  }
}
