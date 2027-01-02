import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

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

interface StoredEntry {
  app: StoredAdoptionApplication;
  storedAtMs: number;
}

const MAX_STORE_ENTRIES = 200;
const TTL_MS = 24 * 60 * 60 * 1000;
const TOKEN_TTL_SECONDS = 24 * 60 * 60;
const memoryStore = new Map<string, StoredEntry>();

// Per-process CSPRNG fallback when no server secret env var is set (local dev).
let fallbackSecret: Buffer | null = null;

function getPdfSigningSecret(): Buffer {
  const explicit = process.env.ADOPTION_PDF_SECRET?.trim();
  if (explicit && explicit.length >= 16) {
    return createHash("sha256").update(explicit, "utf8").digest();
  }
  const adminKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.trim();
  if (adminKey) {
    return createHash("sha256").update(`pawnir-adoption-pdf:${adminKey}`, "utf8").digest();
  }
  if (!fallbackSecret) {
    fallbackSecret = randomBytes(32);
  }
  return fallbackSecret;
}

function pruneStore(nowMs: number): void {
  for (const [key, entry] of memoryStore) {
    if (nowMs - entry.storedAtMs > TTL_MS) {
      memoryStore.delete(key);
    }
  }
  while (memoryStore.size > MAX_STORE_ENTRIES) {
    const oldestKey = memoryStore.keys().next().value;
    if (oldestKey === undefined) break;
    memoryStore.delete(oldestKey);
  }
}

export function saveAdoptionApplication(app: StoredAdoptionApplication): void {
  const nowMs = Date.now();
  pruneStore(nowMs);
  if (memoryStore.has(app.id)) memoryStore.delete(app.id);
  memoryStore.set(app.id, { app, storedAtMs: nowMs });
  if (memoryStore.size > MAX_STORE_ENTRIES) {
    pruneStore(nowMs);
  }
}

export function getAdoptionApplication(id: string): StoredAdoptionApplication | null {
  const entry = memoryStore.get(id);
  if (!entry) return null;
  if (Date.now() - entry.storedAtMs > TTL_MS) {
    memoryStore.delete(id);
    return null;
  }
  return entry.app;
}

export function createAdoptionPdfToken(id: string, ttlSeconds: number = TOKEN_TTL_SECONDS): string {
  const exp = Math.floor(Date.now() / 1000) + Math.max(60, ttlSeconds);
  const sig = createHmac("sha256", getPdfSigningSecret())
    .update(`${id}.${exp}`, "utf8")
    .digest("base64url");
  return `${exp}.${sig}`;
}

export function verifyAdoptionPdfToken(id: string, token: string | null): boolean {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [expRaw, sigRaw] = parts;
  if (!expRaw || !sigRaw || !/^\d+$/.test(expRaw)) return false;

  const exp = Number(expRaw);
  const nowSec = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(exp) || exp <= nowSec) return false;

  const expectedSig = createHmac("sha256", getPdfSigningSecret())
    .update(`${id}.${exp}`, "utf8")
    .digest();

  let providedSig: Buffer;
  try {
    providedSig = Buffer.from(sigRaw, "base64url");
  } catch {
    return false;
  }

  if (providedSig.byteLength !== expectedSig.byteLength) return false;
  return timingSafeEqual(providedSig, expectedSig);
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
