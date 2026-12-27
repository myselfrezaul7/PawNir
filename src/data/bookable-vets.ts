import portalVets from "../../data/portal_vets.json";
import { VETS } from "./vets";

export type BookingMode = "online" | "clinic";

export interface BookableVet {
  /** Canonical ID from src/data/vets.ts (used by /api/bookings). */
  vetId: string;
  /** Preserved legacy PawNir portal ID from data/portal_vets.json. */
  legacyId: string;
  doctorName: string;
  specialty: string;
  clinicName: string;
  city: string;
  fee: number;
  modes: BookingMode[];
  /** `days` uses JavaScript weekday numbers (0 = Sunday) for the Asia/Dhaka calendar date. */
  availability: {
    days: number[];
    slots: string[];
  };
}

interface PortalVetRow {
  id: string;
  name: string;
  specialty: string;
  city: string;
  clinic: string;
  fee: number;
  modes: string[];
  availability: {
    days: number[];
    slots: string[];
  };
}

const LEGACY_TO_VET_ID: Record<string, string> = {
  "vet-nusrat-jahan": "vet-dhaka-pawfect-veterinary-clinic-vet-nusrat-jahan",
  "vet-ahmed-rahman": "vet-chattogram-happy-tails-animal-care-vet-ahmed-rahman",
  "vet-samia-chowdhury": "vet-dhaka-the-pet-hospital-vet-samia-chowdhury",
  "vet-rafiul-islam": "vet-sylhet-carevet-sylhet-vet-rafiul-islam",
};

function isBookingMode(mode: string): mode is BookingMode {
  return mode === "online" || mode === "clinic";
}

function toBookableVet(row: PortalVetRow): BookableVet {
  const vetId = LEGACY_TO_VET_ID[row.id];
  if (!vetId) {
    throw new Error(`Missing vets.ts mapping for bookable partner ${row.id}`);
  }
  const clinic = VETS.find((vet) => vet.id === vetId);
  if (!clinic || !clinic.bookable) {
    throw new Error(`Bookable partner ${row.id} is not flagged bookable in src/data/vets.ts`);
  }
  const modes = row.modes.filter(isBookingMode);
  if (modes.length === 0 || modes.length !== row.modes.length) {
    throw new Error(`Invalid consultation modes for bookable partner ${row.id}`);
  }
  return {
    vetId,
    legacyId: row.id,
    doctorName: row.name,
    specialty: row.specialty,
    clinicName: row.clinic,
    city: row.city,
    fee: row.fee,
    modes,
    availability: {
      days: [...row.availability.days],
      slots: [...row.availability.slots],
    },
  };
}

/** Four verified partner clinics from data/portal_vets.json, matched to consolidated vets.ts IDs. */
export const BOOKABLE_VETS: BookableVet[] = (portalVets as PortalVetRow[]).map(toBookableVet);

export const BOOKABLE_VET_IDS: string[] = BOOKABLE_VETS.map((vet) => vet.vetId);

export function getBookableVet(vetId: string | null | undefined): BookableVet | undefined {
  if (!vetId) return undefined;
  return BOOKABLE_VETS.find((vet) => vet.vetId === vetId);
}

export function getBookableVetByLegacyId(legacyId: string | null | undefined): BookableVet | undefined {
  if (!legacyId) return undefined;
  return BOOKABLE_VETS.find((vet) => vet.legacyId === legacyId);
}
