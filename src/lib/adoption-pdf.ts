export interface StoredAdoptionApplication {
  id: string;
  animalId: string;
  applicantName: string;
  phone: string;
  area: string;
  hasPriorPets: boolean;
  hasNettedWindows?: boolean;
  notes?: string;
  createdAt: string;
}

const memoryStore = new Map<string, StoredAdoptionApplication>();

export function saveAdoptionApplication(app: StoredAdoptionApplication): void {
  memoryStore.set(app.id, app);
}

export function getAdoptionApplication(id: string): StoredAdoptionApplication | null {
  return memoryStore.get(id) ?? null;
}

function pdfEscape(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

/**
 * Self-contained, zero-dependency PDF-1.4 generator compatible with Cloudflare Workers.
 */
export function buildAdoptionPdfBytes(app: StoredAdoptionApplication, petName: string): Uint8Array {
  const lines = [
    "PawNir — Free Adoption Application Agreement",
    "Uniting Kuttawaala & Catwaala | https://pawnir.com",
    "------------------------------------------------------------",
    `Application ID: ${app.id}`,
    `Submitted At:   ${app.createdAt}`,
    `Pet:            ${petName} (${app.animalId})`,
    `Applicant:      ${app.applicantName}`,
    `Phone:          ${app.phone}`,
    `Area:           ${app.area}`,
    `Prior Pets:     ${app.hasPriorPets ? "Yes" : "No"}`,
    ...(typeof app.hasNettedWindows === "boolean"
      ? [`Netted Windows: ${app.hasNettedWindows ? "Yes" : "No"}`]
      : []),
    ...(app.notes ? [`Notes:          ${app.notes.slice(0, 120)}`] : []),
    "------------------------------------------------------------",
    "Commitments:",
    "- Zero adoption fee. Rescued animals may never be resold.",
    "- Provide food, water, safe shelter, vaccines & vet care.",
    "- Contact rescuer immediately if care becomes impossible.",
    "",
    "Adopter Signature: ___________________   Date: ___________",
    "Rescuer Signature: ___________________   Date: ___________",
  ];

  const textOps = [
    "BT",
    "/F1 12 Tf",
    "50 760 Td",
    "18 TL",
    ...lines.map((line, i) => `${i === 0 ? "" : "T* "}(${pdfEscape(line)}) Tj`),
    "ET",
  ].join("\n");

  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    `4 0 obj << /Length ${textOps.length} >> stream\n${textOps}\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
  ];

  let body = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(body.length);
    body += `${obj}\n`;
  }
  const xrefPos = body.length;
  body += `xref\n0 ${objects.length + 1}\n`;
  body += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i++) {
    body += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  body += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

  return new TextEncoder().encode(body);
}
