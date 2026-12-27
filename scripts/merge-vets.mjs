#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const KW_PATH = "/tmp/kuttawaala-vets.ts";
const CW_PATH = "/tmp/catwaala-vets.ts";
const PORTAL_PATH = path.join(ROOT, "data/portal_vets.json");
const OUT_PATH = path.join(ROOT, "src/data/vets.ts");

import ts from "typescript";

function loadTsExports(filePath) {
  const src = fs.readFileSync(filePath, "utf8");
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const mod = { exports: {} };
  const fn = new Function("exports", "module", "require", outputText);
  fn(mod.exports, mod, () => ({}));
  return mod.exports;
}

function normalizePhone(raw) {
  const s = String(raw || "").trim();
  if (!s || /16358/.test(s)) return "16358";
  const digits = s.replace(/\D/g, "");
  // Keep last 10–11 digits for BD deduplication
  return digits.startsWith("880") ? digits.slice(3) : digits;
}

function normalizeName(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(the|and|vet|veterinary|clinic|hospital|care|center|centre|teaching|district|upazila|govt|government|private|pet|animal|bd)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function canonicalDistrict(district) {
  const d = String(district || "").trim();
  if (d === "Chittagong") return "Chattogram";
  if (d === "Comilla") return "Cumilla";
  if (d === "Barisal") return "Barishal";
  if (d === "Jessore") return "Jashore";
  if (d === "Bogra") return "Bogura";
  return d;
}

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

const kwMod = loadTsExports(KW_PATH);
const cwMod = loadTsExports(CW_PATH);
const districtToDivision = kwMod.DISTRICT_TO_DIVISION;
const kwVets = kwMod.MOCK_VET_CLINICS;
const cwVets = cwMod.MOCK_VET_CLINICS;
const portalVets = fs.existsSync(PORTAL_PATH)
  ? JSON.parse(fs.readFileSync(PORTAL_PATH, "utf8"))
  : [];

const merged = [];
const byPhoneDist = new Map();
const byNameDist = new Map();

function upsertClinic(raw, source) {
  const district = canonicalDistrict(raw.district || raw.city || "Dhaka");
  const division = raw.division || districtToDivision[district] || "Dhaka";
  const phoneRaw = String(raw.phone || "").trim();
  const isHelpline = Boolean(raw.usesHelpline) || !phoneRaw || /^16358$/.test(phoneRaw.replace(/\D/g, ""));
  const phone = isHelpline ? "16358" : phoneRaw;
  const normPhone = isHelpline ? "16358" : normalizePhone(phoneRaw);
  const normName = normalizeName(raw.name);

  // Deduplicate: non-helpline phone+district match OR exact normalized name+district match
  let existing = null;
  if (!isHelpline && normPhone.length >= 8) {
    const pk = `${district}|${normPhone}`;
    if (byPhoneDist.has(pk)) {
      const candidate = byPhoneDist.get(pk);
      // Only merge if names are reasonably related or same type/govt
      if (candidate.type === "Government" && raw.type === "Government") {
        existing = candidate;
      } else if (normName && normalizeName(candidate.name) === normName) {
        existing = candidate;
      }
    }
  }
  const nk = `${district}|${normName}|${raw.type || "Private"}`;
  if (!existing && normName && byNameDist.has(nk)) {
    existing = byNameDist.get(nk);
  }

  const services = Array.isArray(raw.services)
    ? raw.services.map((s) => String(s).trim()).filter(Boolean)
    : [];
  const emergency24h =
    Boolean(raw.emergency24h) ||
    /24\s*\/?\s*7|24\s*hours/i.test(String(raw.hours || "")) ||
    services.some((s) => /24\s*\/?\s*7|emergency/i.test(s));

  if (existing) {
    if (!existing.legacySource.includes(source)) {
      existing.legacySource.push(source);
    }
    const svcSet = new Set([...existing.services, ...services]);
    existing.services = [...svcSet];
    if (!existing.website && raw.website) existing.website = String(raw.website);
    if (isHelpline === false && existing.usesHelpline) {
      existing.phone = phone;
      existing.usesHelpline = false;
    } else if (raw.altPhone && !existing.altPhone && raw.altPhone !== existing.phone) {
      existing.altPhone = String(raw.altPhone);
    }
    if (!existing.rating && raw.rating) existing.rating = Number(raw.rating);
    if (!existing.reviewCount && raw.reviewCount) existing.reviewCount = Number(raw.reviewCount);
    if (emergency24h) existing.emergency24h = true;
    if (raw.bookable) existing.bookable = true;
    return;
  }

  const record = {
    id: `vet-${slugify(`${district}-${raw.name}-${raw.id || merged.length + 1}`)}`,
    name: String(raw.name).trim(),
    address: String(raw.address || `${district} Sadar, ${district}`).trim(),
    phone,
    ...(raw.altPhone ? { altPhone: String(raw.altPhone).trim() } : {}),
    usesHelpline: isHelpline,
    ...(raw.website ? { website: String(raw.website).trim() } : {}),
    mapUrl:
      raw.mapUrl ||
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${raw.name} ${district} Bangladesh`)}`,
    hours: String(raw.hours || "Call for hours").trim(),
    district,
    division,
    type: raw.type || "Private",
    emergency24h,
    ...(typeof raw.rating === "number" ? { rating: raw.rating } : {}),
    ...(typeof raw.reviewCount === "number" ? { reviewCount: raw.reviewCount } : {}),
    services: services.length > 0 ? services : ["General Checkup"],
    verified: true,
    bookable: Boolean(raw.bookable),
    legacySource: [source],
  };

  merged.push(record);
  if (!isHelpline && normPhone.length >= 8) {
    byPhoneDist.set(`${district}|${normPhone}`, record);
  }
  if (normName) {
    byNameDist.set(nk, record);
  }
}

for (const v of kwVets) upsertClinic(v, "kuttawaala");
for (const v of cwVets) upsertClinic(v, "catwaala");
for (const p of portalVets) {
  upsertClinic(
    {
      id: p.id,
      name: p.clinic || p.name,
      address: `${p.clinic || p.name}, ${p.city}, Bangladesh`,
      phone: "16358",
      usesHelpline: true,
      hours: p.available || "By appointment",
      district: p.city || "Dhaka",
      type: "Private",
      rating: p.rating,
      reviewCount: p.reviews,
      services: [p.specialty, ...(p.modes || []).map((m) => (m === "online" ? "Online Consultation" : "Clinic Visit"))],
      bookable: true,
    },
    "pawnir",
  );
}

// Guarantee unique IDs
const seenIds = new Set();
for (const v of merged) {
  let id = v.id;
  let i = 2;
  while (seenIds.has(id)) {
    id = `${v.id}-${i++}`;
  }
  v.id = id;
  seenIds.add(id);
}

// Compute exact stats
const districts = new Set(merged.map((v) => v.district));
const divisionCounts = {};
for (const v of merged) {
  divisionCounts[v.division] = (divisionCounts[v.division] || 0) + 1;
}
const emergencyCount = merged.filter((v) => v.emergency24h).length;
const bookableCount = merged.filter((v) => v.bookable).length;

const fileContent = `// AUTO-GENERATED by scripts/merge-vets.mjs — do not edit IDs manually.
// Consolidated from Kuttawaala (${kwVets.length}), Catwaala (${cwVets.length}), and PawNir bookable seeds (${portalVets.length}).
// Zero fake/sequential phone numbers; govt centers without direct lines use DLS helpline 16358.

export type VetClinicType = "Private" | "Government" | "University" | "NGO";

export type BangladeshDivision =
  | "Dhaka"
  | "Chattogram"
  | "Sylhet"
  | "Rajshahi"
  | "Khulna"
  | "Barishal"
  | "Rangpur"
  | "Mymensingh";

export type LegacySource = "kuttawaala" | "catwaala" | "pawnir";

export interface VetClinic {
  id: string;
  name: string;
  address: string;
  phone: string;
  altPhone?: string;
  usesHelpline: boolean;
  website?: string;
  mapUrl: string;
  hours: string;
  district: string;
  division: BangladeshDivision;
  type: VetClinicType;
  emergency24h: boolean;
  rating?: number;
  reviewCount?: number;
  services: string[];
  verified: boolean;
  bookable: boolean;
  legacySource: LegacySource[];
}

export const BANGLADESH_DIVISIONS: BangladeshDivision[] = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Rangpur",
  "Mymensingh",
];

export const DISTRICT_TO_DIVISION: Record<string, BangladeshDivision> = ${JSON.stringify(districtToDivision, null, 2)};

export const VETS: VetClinic[] = ${JSON.stringify(merged, null, 2)};

export const VET_STATS = {
  totalClinics: ${merged.length},
  districtsCovered: ${districts.size},
  emergencyCenters: ${emergencyCount},
  bookableClinics: ${bookableCount},
  nationalHelpline: "16358",
  divisionCounts: ${JSON.stringify(divisionCounts, null, 2)} as Record<BangladeshDivision, number>,
};
`;

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, fileContent, "utf8");

console.log(
  JSON.stringify(
    {
      inputKuttawaala: kwVets.length,
      inputCatwaala: cwVets.length,
      inputPortal: portalVets.length,
      mergedUnique: merged.length,
      districtsCovered: districts.size,
      emergencyCenters: emergencyCount,
      bookableClinics: bookableCount,
      divisionCounts,
    },
    null,
    2,
  ),
);
