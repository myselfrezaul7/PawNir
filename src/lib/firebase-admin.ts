import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, initializeFirestore, type Firestore } from "firebase-admin/firestore";

/**
 * Server-only Firebase Admin SDK helper for route handlers (`/api/*`).
 * Never import this module from client components. All FIREBASE_ADMIN_* env vars
 * are read lazily at request time and are never exposed to clients.
 */

const ADMIN_APP_NAME = "pawnir-admin";

interface FirebaseAdminCredentials {
  projectId: string;
  clientEmail: string;
  privateKey: string;
}

export interface FirebaseAdminServices {
  auth: Auth;
  db: Firestore;
}

export interface VerifiedFirebaseUser {
  uid: string;
  email?: string;
  emailVerified?: boolean;
  adminClaim?: boolean;
}

export type VerifyFirebaseIdTokenResult =
  | { ok: true; user: VerifiedFirebaseUser }
  | { ok: false; reason: "missing" | "invalid" | "unavailable" };

function readEnvValue(value: string | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

function readAdminCredentials(): FirebaseAdminCredentials | null {
  const projectId = readEnvValue(process.env.FIREBASE_ADMIN_PROJECT_ID);
  const clientEmail = readEnvValue(process.env.FIREBASE_ADMIN_CLIENT_EMAIL);
  const rawPrivateKey = readEnvValue(process.env.FIREBASE_ADMIN_PRIVATE_KEY);
  if (!projectId || !clientEmail || !rawPrivateKey) return null;
  return {
    projectId,
    clientEmail,
    // Escaped newlines are common when the service-account key is stored in env vars.
    privateKey: rawPrivateKey.replace(/\\n/g, "\n"),
  };
}

/** True when all server-only Admin SDK credentials are present (does not validate them). */
export function isFirebaseAdminConfigured(): boolean {
  return readAdminCredentials() !== null;
}

let cachedServices: FirebaseAdminServices | null = null;
let pendingInit: Promise<FirebaseAdminServices | null> | null = null;
let hasWarnedMissingConfig = false;
let hasWarnedInitFailure = false;

function getOrCreateAdminApp(credentials: FirebaseAdminCredentials): App {
  const existingApp = getApps().find((app) => app.name === ADMIN_APP_NAME);
  if (existingApp) return existingApp;

  return initializeApp(
    {
      credential: cert({
        projectId: credentials.projectId,
        clientEmail: credentials.clientEmail,
        privateKey: credentials.privateKey,
      }),
      projectId: credentials.projectId,
    },
    ADMIN_APP_NAME,
  );
}

async function initializeServices(credentials: FirebaseAdminCredentials): Promise<FirebaseAdminServices> {
  const app = getOrCreateAdminApp(credentials);
  let db: Firestore;
  try {
    // Use HTTPS REST transport so Admin Firestore works reliably on Cloudflare Workers (workerd).
    db = initializeFirestore(app, { preferRest: true });
  } catch {
    db = getFirestore(app);
  }
  return {
    auth: getAuth(app),
    db,
  };
}

/**
 * Lazily initialize and cache the named "pawnir-admin" app.
 * Returns null (after one generic warning per failure type) when credentials are
 * missing or initialization fails; callers must fail closed with 503.
 */
export async function getFirebaseAdmin(): Promise<FirebaseAdminServices | null> {
  if (cachedServices) return cachedServices;

  const credentials = readAdminCredentials();
  if (!credentials) {
    if (!hasWarnedMissingConfig) {
      hasWarnedMissingConfig = true;
      console.warn("[firebase-admin] Admin SDK credentials are not configured; booking endpoints are unavailable.");
    }
    return null;
  }

  if (!pendingInit) {
    pendingInit = initializeServices(credentials)
      .then((services) => {
        cachedServices = services;
        return services;
      })
      .catch(() => {
        if (!hasWarnedInitFailure) {
          hasWarnedInitFailure = true;
          console.warn("[firebase-admin] Admin SDK initialization failed; booking endpoints are unavailable.");
        }
        return null;
      })
      .finally(() => {
        // Allow a later request to retry transient initialization failures.
        if (!cachedServices) pendingInit = null;
      });
  }

  return pendingInit;
}

function extractBearerToken(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const match = /^Bearer\s+(\S+)$/i.exec(header.trim());
  const token = match?.[1]?.trim();
  return token ? token : null;
}

function readErrorCode(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code?: unknown }).code;
    if (typeof code === "string") return code;
  }
  return "";
}

/**
 * Verify `Authorization: Bearer <Firebase ID token>` via the Admin SDK.
 * Only the verified uid/email from the decoded token are returned.
 */
export async function verifyFirebaseIdToken(
  request: Request,
  options?: { checkRevoked?: boolean },
): Promise<VerifyFirebaseIdTokenResult> {
  const token = extractBearerToken(request);
  if (!token) return { ok: false, reason: "missing" };

  const admin = await getFirebaseAdmin();
  if (!admin) return { ok: false, reason: "unavailable" };

  try {
    const decoded = await admin.auth.verifyIdToken(token, options?.checkRevoked === true);
    const uid = typeof decoded.uid === "string" ? decoded.uid.trim() : "";
    if (!uid) return { ok: false, reason: "invalid" };
    const email =
      typeof decoded.email === "string" && decoded.email.trim().length > 0
        ? decoded.email.trim()
        : undefined;
    const emailVerified = decoded.email_verified === true;
    const adminClaim = decoded.admin === true;
    return {
      ok: true,
      user: {
        uid,
        ...(email ? { email } : {}),
        emailVerified,
        adminClaim,
      },
    };
  } catch (error) {
    const code = readErrorCode(error);
    if (code === "auth/internal-error" || code === "app/invalid-credential" || code === "app/network-error") {
      if (!hasWarnedInitFailure) {
        hasWarnedInitFailure = true;
        console.warn("[firebase-admin] Token verification is unavailable; booking endpoints are temporarily unavailable.");
      }
      return { ok: false, reason: "unavailable" };
    }
    // Never log the token or raw SDK error details for malformed/expired tokens.
    return { ok: false, reason: "invalid" };
  }
}
