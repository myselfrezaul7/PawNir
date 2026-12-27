import { NextResponse } from "next/server";
import { verifyFirebaseIdToken, type VerifiedFirebaseUser } from "@/lib/firebase-admin";
import { checkRateLimit } from "@/lib/rate-limit";
import { BookingError } from "@/services/BookingService";

/**
 * Shared helpers for server-side `/api/*` route handlers.
 * All responses set `Cache-Control: no-store` and use `{ error, code }` error bodies.
 */

export const MAX_JSON_BODY_BYTES = 16 * 1024;
const DEFAULT_RATE_LIMIT_WINDOW_MS = 60_000;
const NO_STORE_HEADER = { "Cache-Control": "no-store" } as const;

export function apiJson<T>(
  body: T,
  init?: { status?: number; headers?: Record<string, string> },
): NextResponse {
  return NextResponse.json(body, {
    status: init?.status ?? 200,
    headers: { ...NO_STORE_HEADER, ...(init?.headers ?? {}) },
  });
}

export function apiError(
  status: number,
  code: string,
  message: string,
  headers?: Record<string, string>,
): NextResponse {
  return NextResponse.json(
    { error: message, code },
    {
      status,
      headers: { ...NO_STORE_HEADER, ...(headers ?? {}) },
    },
  );
}

/** First IP from `x-forwarded-for`, falling back to `x-real-ip`, else "unknown". */
export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "unknown";
}

export type AuthResult =
  | { ok: true; user: VerifiedFirebaseUser }
  | { ok: false; response: NextResponse };

/**
 * Require a verified Firebase ID token.
 * - missing/invalid token -> 401 AUTH_REQUIRED
 * - Admin SDK unconfigured/unavailable -> 503 BOOKING_UNAVAILABLE
 */
export async function requireAuth(request: Request): Promise<AuthResult> {
  const result = await verifyFirebaseIdToken(request);
  if (result.ok) return { ok: true, user: result.user };

  if (result.reason === "unavailable") {
    return {
      ok: false,
      response: apiError(
        503,
        "BOOKING_UNAVAILABLE",
        "Online booking is temporarily unavailable. Please try again later.",
      ),
    };
  }

  const message =
    result.reason === "missing"
      ? "Please sign in to continue."
      : "Your sign-in session is invalid or has expired. Please sign in again.";
  return {
    ok: false,
    response: apiError(401, "AUTH_REQUIRED", message),
  };
}

export interface RateLimitRule {
  key: string;
  maxRequests: number;
  windowMs?: number;
}

export function enforceRateLimits(rules: RateLimitRule[]): NextResponse | null {
  for (const rule of rules) {
    const result = checkRateLimit(
      rule.key,
      rule.maxRequests,
      rule.windowMs ?? DEFAULT_RATE_LIMIT_WINDOW_MS,
    );
    if (!result.allowed) {
      const retryAfterSeconds = Math.max(1, Math.ceil(result.retryAfterMs / 1000));
      return apiError(429, "RATE_LIMITED", "Too many requests. Please wait a moment and try again.", {
        "Retry-After": String(retryAfterSeconds),
      });
    }
  }
  return null;
}

/**
 * Enforce a per-uid rate limit plus an optional broader per-IP ceiling.
 * Returns the 429 response when a limit is exceeded, otherwise null.
 */
export function enforceUserRateLimit(options: {
  bucket: string;
  uid: string;
  ip: string;
  maxRequests: number;
  maxRequestsPerIp?: number;
  windowMs?: number;
}): NextResponse | null {
  const { bucket, uid, ip, maxRequests, maxRequestsPerIp, windowMs } = options;
  const rules: RateLimitRule[] = [
    { key: `bookings:${bucket}:uid:${uid}`, maxRequests, windowMs },
  ];
  if (maxRequestsPerIp && ip && ip !== "unknown") {
    rules.push({ key: `bookings:${bucket}:ip:${ip}`, maxRequests: maxRequestsPerIp, windowMs });
  }
  return enforceRateLimits(rules);
}

export type JsonBodyResult =
  | { ok: true; data: unknown }
  | { ok: false; response: NextResponse };

/**
 * Read and parse a JSON request body.
 * - Content-Length or actual UTF-8 size > maxBytes -> 413 PAYLOAD_TOO_LARGE
 * - Unreadable, empty, or malformed JSON -> 400 INVALID_INPUT
 */
export async function readJsonBody(
  request: Request,
  maxBytes: number = MAX_JSON_BODY_BYTES,
): Promise<JsonBodyResult> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      return {
        ok: false,
        response: apiError(413, "PAYLOAD_TOO_LARGE", "Request body is too large."),
      };
    }
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return {
      ok: false,
      response: apiError(400, "INVALID_INPUT", "Request body could not be read."),
    };
  }

  if (new TextEncoder().encode(rawBody).byteLength > maxBytes) {
    return {
      ok: false,
      response: apiError(413, "PAYLOAD_TOO_LARGE", "Request body is too large."),
    };
  }

  if (!rawBody.trim()) {
    return {
      ok: false,
      response: apiError(400, "INVALID_INPUT", "Request body must be valid JSON."),
    };
  }

  try {
    return { ok: true, data: JSON.parse(rawBody) as unknown };
  } catch {
    return {
      ok: false,
      response: apiError(400, "INVALID_INPUT", "Request body must be valid JSON."),
    };
  }
}

/** Map BookingError to its typed JSON response; log only generic context for unknown errors. */
export function handleRouteError(error: unknown, scope: string): NextResponse {
  if (error instanceof BookingError) {
    return apiError(error.status, error.code, error.message);
  }
  const errorName = error instanceof Error ? error.name : typeof error;
  console.error(`[api:${scope}] Unexpected error`, { errorName });
  return apiError(500, "INTERNAL_ERROR", "Something went wrong. Please try again.");
}
