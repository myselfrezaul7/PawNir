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
import { bookingSchema, type BookingInput } from "@/lib/validation";
import { BookingService } from "@/services/BookingService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  const limited = enforceUserRateLimit({
    bucket: "list",
    uid: auth.user.uid,
    ip: getClientIp(request),
    maxRequests: 30,
    maxRequestsPerIp: 120,
  });
  if (limited) return limited;

  try {
    const bookings = await BookingService.listBookings(auth.user.uid);
    return apiJson({ bookings });
  } catch (error) {
    return handleRouteError(error, "bookings/list");
  }
}

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  const limited = enforceUserRateLimit({
    bucket: "create",
    uid: auth.user.uid,
    ip: getClientIp(request),
    maxRequests: 10,
    maxRequestsPerIp: 40,
  });
  if (limited) return limited;

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = bookingSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiError(400, "INVALID_INPUT", "Please check the booking details and try again.");
  }

  // Build the service input from allowlisted schema fields only.
  // ownerId, status, fee, vetName, timestamps, etc. can never be supplied by the client.
  const input: BookingInput = {
    vetId: parsed.data.vetId,
    date: parsed.data.date,
    time: parsed.data.time,
    mode: parsed.data.mode,
    ...(parsed.data.petName !== undefined ? { petName: parsed.data.petName } : {}),
    ...(parsed.data.petSpecies !== undefined ? { petSpecies: parsed.data.petSpecies } : {}),
    ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
  };

  try {
    const booking = await BookingService.createBooking(
      {
        uid: auth.user.uid,
        ...(auth.user.email ? { email: auth.user.email } : {}),
      },
      input,
    );
    return apiJson(
      { booking },
      { status: 201, headers: { Location: `/api/bookings/${encodeURIComponent(booking.id)}` } },
    );
  } catch (error) {
    return handleRouteError(error, "bookings/create");
  }
}
