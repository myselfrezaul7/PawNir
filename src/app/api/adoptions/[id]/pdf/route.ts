import { NextResponse } from "next/server";
import { ANIMALS } from "@/data/animals";
import { buildAdoptionPdfBytes, getAdoptionApplication } from "@/lib/adoption-pdf";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const app = getAdoptionApplication(id) ?? {
    id,
    animalId: "general",
    applicantName: "PawNir Adopter",
    phone: "—",
    area: "Bangladesh",
    hasPriorPets: false,
    createdAt: new Date().toISOString(),
  };

  const pet = ANIMALS.find((a) => a.id === app.animalId);
  const bytes = buildAdoptionPdfBytes(app, pet?.name ?? "Rescued Companion");

  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="pawnir-adoption-${id.replace(/[^a-z0-9-]/gi, "")}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
