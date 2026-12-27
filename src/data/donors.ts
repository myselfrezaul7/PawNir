import donorsJson from "../../data/donors.json";

export interface BloodDonorPublic {
  id: string;
  petName: string;
  species: "dog" | "cat";
  bloodType: string;
  weightKg: number;
  vaccinated: boolean;
  area: string;
  city: string;
  available: boolean;
  verified: boolean;
  badge: string;
  lastDonationAt?: string;
}

// Privacy-first projection: NEVER expose owner email/phone in public donor arrays.
export const BLOOD_DONORS: BloodDonorPublic[] = donorsJson.map((d) => ({
  id: d.id,
  petName: d.petName,
  species: d.species === "cat" ? "cat" : "dog",
  bloodType: d.bloodType,
  weightKg: d.weightKg,
  vaccinated: Boolean(d.vaccinated),
  area: d.area,
  city: d.city,
  available: Boolean(d.available),
  verified: Boolean(d.verified),
  badge: d.badge,
  lastDonationAt: d.lastDonationAt ?? undefined,
}));

export function getCompatibleDonorTypes(species: "dog" | "cat", recipientType: string): string[] {
  const norm = recipientType.toLowerCase();
  if (species === "cat") {
    if (norm.includes("ab")) return ["Type A", "Type B", "Type AB"];
    if (norm.includes("b")) return ["Type B"];
    return ["Type A"];
  }
  if (norm.includes("1.1+") || norm.includes("positive")) {
    return ["DEA 1.1- (Universal)", "DEA 1.1+"];
  }
  return ["DEA 1.1- (Universal)"];
}
