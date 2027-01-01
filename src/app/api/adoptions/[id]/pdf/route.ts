import { NextResponse } from "next/server";
import { ANIMALS } from "@/data/animals";
import {
  buildAdoptionPdfBytes,
  getAdoptionApplication,
  type StoredAdoptionApplication,
} from "@/lib/adoption-pdf";
import { getFirebaseAdmin } from "@/lib/firebase-admin";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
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
        // Fallback below if Firestore unavailable
      }
    }
  }

  const finalApp: StoredAdoptionApplication = app ?? {
    id,
    animalId: "general",
    applicantName: "PawNir Adopter",
    phone: "—",
    area: "Bangladesh",
    hasPriorPets: false,
    createdAt: new Date().toISOString(),
  };

  const pet = ANIMALS.find((a) => a.id === finalApp.animalId);
  const bytes = buildAdoptionPdfBytes(finalApp, pet?.name ?? "Rescued Companion");

  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="pawnir-adoption-${id.replace(/[^a-z0-9-]/gi, "")}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
