import { NextResponse } from "next/server";
import { ANIMALS } from "@/data/animals";
import { verifyAdminRequest } from "@/lib/admin-auth";
import {
  buildAdoptionPdfBytes,
  getAdoptionApplication,
  verifyAdoptionPdfToken,
  type StoredAdoptionApplication,
} from "@/lib/adoption-pdf";
import { apiError, enforceRateLimits, getClientIp } from "@/lib/api-utils";
import { getFirebaseAdmin } from "@/lib/firebase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ADOPTION_ID_RE = /^[a-zA-Z0-9_-]{8,64}$/;

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const ip = getClientIp(req);
  const limited = enforceRateLimits([{ key: `adopt-pdf:${ip}`, maxRequests: 20, windowMs: 60_000 }]);
  if (limited) return limited;

  const { id } = await context.params;
  if (!ADOPTION_ID_RE.test(id)) {
    return apiError(400, "INVALID_INPUT", "Invalid adoption application ID.");
  }

  const url = new URL(req.url);
  const token = url.searchParams.get("token");
  let authorized = verifyAdoptionPdfToken(id, token);

  if (!authorized && req.headers.get("authorization")) {
    const adminAuth = await verifyAdminRequest(req);
    if (adminAuth.ok) {
      authorized = true;
    } else {
      return adminAuth.response;
    }
  }

  if (!authorized) {
    return apiError(
      401,
      "AUTH_REQUIRED",
      "A valid signed download link or administrator authentication is required.",
    );
  }

  let app: StoredAdoptionApplication | null = getAdoptionApplication(id);

  if (!app) {
    const admin = await getFirebaseAdmin();
    if (admin) {
      try {
        const snap = await admin.db.collection("adoptions").doc(id).get();
        if (snap.exists) {
          const d = snap.data() ?? {};
          const rawCreated = d.createdAt;
          const createdAt =
            rawCreated && typeof rawCreated === "object" && "toDate" in rawCreated
              ? (rawCreated as { toDate: () => Date }).toDate().toISOString()
              : new Date().toISOString();
          app = {
            id,
            animalId: String(d.animalId || "general"),
            applicantName: String(d.applicantName || "PawNir Adopter"),
            phone: String(d.phone || "—"),
            area: String(d.area || "Bangladesh"),
            hasPriorPets: Boolean(d.hasPriorPets),
            hasNettedWindows:
              typeof d.hasNettedWindows === "boolean" ? d.hasNettedWindows : undefined,
            notes: typeof d.notes === "string" && d.notes ? d.notes : undefined,
            createdAt,
          };
        }
      } catch {
        // Handled cleanly below
      }
    }
  }

  if (!app) {
    return apiError(404, "NOT_FOUND", "Adoption application PDF could not be found.");
  }

  const pet = ANIMALS.find((a) => a.id === app.animalId);
  const bytes = buildAdoptionPdfBytes(app, pet?.name ?? "Rescued Companion");
  const safeFileId = id.replace(/[^a-z0-9_-]/gi, "");

  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="pawnir-adoption-${safeFileId}.pdf"`,
      "Cache-Control": "no-store, private",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
