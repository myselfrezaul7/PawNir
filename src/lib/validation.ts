import { z } from "zod";

/**
 * Strip HTML tags and ASCII control characters without entity-encoding quotes/ampersands.
 */
export function sanitizeInput(value: string, maxLength = 500): string {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

/**
 * Allow only explicit http(s) URLs.
 */
export function isSafeUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export const bookingPetSpeciesSchema = z.enum(["dog", "cat", "bird", "rabbit", "other"]);

export const bookingSchema = z.object({
  vetId: z.string().trim().min(2).max(120),
  date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().trim().min(3).max(20),
  mode: z.enum(["online", "clinic"]),
  petName: z.string().trim().min(1).max(60).optional(),
  petSpecies: bookingPetSpeciesSchema.optional(),
  notes: z.string().trim().max(400).optional(),
});

export const availabilityQuerySchema = z.object({
  date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
  mode: z.enum(["online", "clinic"]),
});

export const bookingCancelSchema = z.object({
  action: z.literal("cancel"),
});

export const bookingIdSchema = z.string().trim().regex(/^[A-Za-z0-9_-]{8,128}$/);

export type BookingInput = z.infer<typeof bookingSchema>;

export const bdPhoneSchema = z
  .string()
  .trim()
  .regex(/^[+\d\s().-]{5,25}$/, "Please enter a valid phone number.")
  .refine((val) => {
    const digits = val.replace(/\D/g, "");
    return digits.length >= 5 && digits.length <= 15;
  }, "Please enter a valid phone number.");

export const lostReportSchema = z.object({
  type: z.enum(["lost", "found", "injured"]),
  species: z.enum(["dog", "cat", "other"]),
  title: z.string().min(4).max(120),
  description: z.string().min(10).max(1000),
  area: z.string().min(2).max(100),
  city: z.string().min(2).max(60),
  contactName: z.string().min(2).max(80),
  contactPhone: bdPhoneSchema,
});

export const adoptionApplicationSchema = z.object({
  animalId: z.string().min(2).max(120),
  applicantName: z.string().min(2).max(100),
  phone: bdPhoneSchema,
  area: z.string().min(2).max(120),
  hasNettedWindows: z.boolean().optional(),
  hasPriorPets: z.boolean(),
  notes: z.string().max(800).optional(),
});

export const donorRequestSchema = z.object({
  donorId: z.string().min(2).max(120),
  species: z.enum(["dog", "cat"]),
  neededBloodType: z.string().min(2).max(40),
  clinicArea: z.string().min(2).max(120),
  urgency: z.enum(["routine", "urgent", "critical"]),
  message: z.string().min(10).max(500),
});

export const volunteerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(150),
  phone: bdPhoneSchema,
  area: z.string().trim().min(2).max(100).optional(),
  role: z.enum(["general", "rescue", "foster", "transport", "media", "events"]),
  message: z.string().max(600).optional(),
});

export const memorialSchema = z.object({
  petName: z.string().min(1).max(60),
  species: z.enum(["dog", "cat"]),
  years: z.string().max(40).optional(),
  message: z.string().min(5).max(600),
});

export const donorRegistrationSchema = z.object({
  petName: z.string().trim().min(1).max(60),
  species: z.enum(["dog", "cat"]),
  bloodType: z.string().trim().min(2).max(40),
  weightKg: z.coerce.number().finite().min(2).max(90),
  area: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(60),
  vaccinated: z.boolean(),
});

export const fosterRequestSchema = z.object({
  fosterId: z.string().trim().min(2).max(120),
  requesterName: z.string().trim().min(2).max(100),
  species: z.enum(["dog", "cat", "other"]),
  duration: z.string().trim().min(2).max(60),
  area: z.string().trim().min(2).max(100),
  notes: z.string().trim().min(5).max(600),
});

export const donationPledgeSchema = z.object({
  fund: z.enum(["dog", "cat", "general"]),
  amountBdt: z.coerce.number().finite().min(100).max(500000),
  donorName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(150),
  phone: bdPhoneSchema.optional(),
  note: z.string().trim().max(400).optional(),
});

export const adminActionSchema = z.object({
  action: z.string().trim().min(2).max(64),
  targetCollection: z.string().trim().min(2).max(64),
  targetId: z.string().trim().min(1).max(128),
  summary: z.string().trim().min(3).max(400),
});

export const adminRecordUpdateSchema = z.object({
  collection: z.enum([
    "volunteers",
    "reports",
    "bookings",
    "adoptions",
    "donor_requests",
    "donations",
    "memorials",
    "users",
  ]),
  id: z.string().trim().min(1).max(128),
  status: z.string().trim().min(2).max(32).optional(),
  approved: z.boolean().optional(),
  role: z.enum(["admin", "member"]).optional(),
  note: z.string().trim().max(300).optional(),
});

export const adminRecordDeleteSchema = z.object({
  collection: z.enum([
    "volunteers",
    "reports",
    "adoptions",
    "donor_requests",
    "donations",
    "memorials",
  ]),
  id: z.string().trim().min(1).max(128),
  reason: z.string().trim().max(240).optional(),
});
