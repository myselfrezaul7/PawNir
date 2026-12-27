import { createHash } from "node:crypto";
import {
  FieldValue,
  Timestamp,
  type DocumentData,
  type DocumentReference,
  type Firestore,
} from "firebase-admin/firestore";
import { getBookableVet, type BookableVet, type BookingMode } from "@/data/bookable-vets";
import {
  BOOKING_WINDOW_DAYS,
  DHAKA_TIME_ZONE,
  canonicalizeSlotLabel,
  getScheduledSlots,
  isSlotInFuture,
  isWithinBookingWindow,
  parseIsoDate,
} from "@/lib/bangladesh-time";
import { getFirebaseAdmin } from "@/lib/firebase-admin";
import { bookingIdSchema, bookingSchema, sanitizeInput, type BookingInput } from "@/lib/validation";

/**
 * Server-authoritative vet booking service.
 *
 * Writes go through the Firebase Admin SDK only (firestore.rules denies all client
 * writes to `bookings` and `booking_slots`). Every create/cancel runs in a Firestore
 * transaction with all reads before any writes. A deterministic lock document in the
 * server-only `booking_slots` collection serializes concurrent slot reservations, and
 * an equality query on `bookings` (vetId + date) guards against legacy bookings that
 * predate the lock documents.
 *
 * Error mapping (BookingError.status / BookingError.code):
 * - 400 INVALID_INPUT            – malformed service input (routes normally catch this first)
 * - 404 NOT_BOOKABLE             – unknown or non-bookable veterinarian
 * - 400 INVALID_DATE             – malformed or out-of-window date (today..+60 days Asia/Dhaka)
 * - 400 INVALID_MODE             – consultation mode not offered by the veterinarian
 * - 409 SLOT_UNAVAILABLE         – unscheduled/past slot or slot already booked (BookingConflictError)
 * - 503 BOOKING_UNAVAILABLE      – Admin SDK credentials/init unavailable (fail closed)
 * - 404 BOOKING_NOT_FOUND        – missing booking, or booking owned by another user (no existence leak)
 * - 409 BOOKING_NOT_CANCELLABLE  – booking status is not pending/confirmed
 * - 500 INTERNAL_ERROR           – unexpected failure (generic log context only)
 */

export type BookingPetSpecies = NonNullable<BookingInput["petSpecies"]>;

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "declined" | "completed";

export interface BookingRecord {
  id: string;
  vetId: string;
  vetName: string;
  doctorName: string;
  date: string;
  time: string;
  mode: BookingMode;
  timezone: string;
  fee: number;
  petName?: string;
  petSpecies?: BookingPetSpecies;
  notes?: string;
  status: BookingStatus;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface AvailabilityResult {
  vetId: string;
  date: string;
  mode: BookingMode;
  timezone: typeof DHAKA_TIME_ZONE;
  slots: string[];
}

export interface BookingUser {
  uid: string;
  email?: string;
}

export type BookingErrorCode =
  | "INVALID_INPUT"
  | "NOT_BOOKABLE"
  | "INVALID_DATE"
  | "INVALID_MODE"
  | "SLOT_UNAVAILABLE"
  | "BOOKING_UNAVAILABLE"
  | "BOOKING_NOT_FOUND"
  | "BOOKING_NOT_CANCELLABLE"
  | "INTERNAL_ERROR";

export class BookingError extends Error {
  readonly code: BookingErrorCode;
  readonly status: number;

  constructor(code: BookingErrorCode, message: string, status: number) {
    super(message);
    this.name = "BookingError";
    this.code = code;
    this.status = status;
  }
}

/** Thrown inside the booking transaction when the vet/date/time slot is already held. */
export class BookingConflictError extends BookingError {
  constructor(message = "That time slot is no longer available. Please choose another slot.") {
    super("SLOT_UNAVAILABLE", message, 409);
    this.name = "BookingConflictError";
  }
}

const BOOKINGS_COLLECTION = "bookings";
const BOOKING_SLOTS_COLLECTION = "booking_slots";
const MAX_LISTED_BOOKINGS = 50;
const SLOT_LOCK_PREFIX = "slot-";

const GENERIC_INTERNAL_MESSAGE = "Something went wrong while processing your booking. Please try again.";
const UNAVAILABLE_MESSAGE = "Online booking is temporarily unavailable. Please try again later.";

/** Deterministic lock id for a canonical vet/date/time slot (server-only collection). */
export function getBookingSlotLockId(vetId: string, date: string, canonicalTime: string): string {
  const digest = createHash("sha256")
    .update(`${vetId}|${date}|${canonicalTime}`, "utf8")
    .digest("hex");
  return `${SLOT_LOCK_PREFIX}${digest.slice(0, 48)}`;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function readTrimmedString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/** Convert Firestore Timestamp / Date / ISO string / {seconds,nanoseconds} safely to ISO. */
export function toIsoTimestamp(value: unknown): string | null {
  if (value === null || value === undefined) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }

  if (value instanceof Timestamp) {
    try {
      return value.toDate().toISOString();
    } catch {
      return null;
    }
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }

  if (typeof value === "object") {
    const candidate = value as {
      toDate?: unknown;
      seconds?: unknown;
      _seconds?: unknown;
      nanoseconds?: unknown;
      _nanoseconds?: unknown;
    };

    if (typeof candidate.toDate === "function") {
      try {
        const date = (candidate.toDate as () => Date).call(value);
        if (date instanceof Date && !Number.isNaN(date.getTime())) return date.toISOString();
      } catch {
        return null;
      }
    }

    const seconds =
      typeof candidate.seconds === "number"
        ? candidate.seconds
        : typeof candidate._seconds === "number"
          ? candidate._seconds
          : null;
    if (seconds !== null && Number.isFinite(seconds)) {
      const nanos =
        typeof candidate.nanoseconds === "number"
          ? candidate.nanoseconds
          : typeof candidate._nanoseconds === "number"
            ? candidate._nanoseconds
            : 0;
      const millis = seconds * 1000 + Math.floor((Number.isFinite(nanos) ? nanos : 0) / 1_000_000);
      const date = new Date(millis);
      return Number.isNaN(date.getTime()) ? null : date.toISOString();
    }
  }

  return null;
}

function normalizeBookingStatus(value: unknown): BookingStatus {
  switch (value) {
    case "pending":
    case "confirmed":
    case "cancelled":
    case "declined":
    case "completed":
      return value;
    default:
      return "pending";
  }
}

function normalizeBookingMode(value: unknown): BookingMode {
  return value === "online" ? "online" : "clinic";
}

function normalizePetSpecies(value: unknown): BookingPetSpecies | undefined {
  return value === "dog" || value === "cat" || value === "bird" || value === "rabbit" || value === "other"
    ? value
    : undefined;
}

/** Active bookings (anything not cancelled/declined) hold their slot. */
function isActiveBookingData(data: DocumentData | undefined): boolean {
  if (!data) return false;
  const status = data.status;
  return status !== "cancelled" && status !== "declined";
}

function serializeBooking(id: string, data: DocumentData): BookingRecord {
  const rawTime = asString(data.time);
  const canonicalTime = canonicalizeSlotLabel(rawTime);
  const fee =
    typeof data.fee === "number" && Number.isFinite(data.fee) ? data.fee : 0;

  const record: BookingRecord = {
    id,
    vetId: asString(data.vetId),
    vetName: asString(data.vetName),
    doctorName: asString(data.doctorName),
    date: asString(data.date),
    time: canonicalTime ?? rawTime,
    mode: normalizeBookingMode(data.mode),
    timezone: readTrimmedString(data.timezone) ?? DHAKA_TIME_ZONE,
    fee,
    status: normalizeBookingStatus(data.status),
    createdAt: toIsoTimestamp(data.createdAt),
    updatedAt: toIsoTimestamp(data.updatedAt),
  };

  const petName = readTrimmedString(data.petName);
  if (petName) record.petName = petName;
  const petSpecies = normalizePetSpecies(data.petSpecies);
  if (petSpecies) record.petSpecies = petSpecies;
  const notes = readTrimmedString(data.notes);
  if (notes) record.notes = notes;

  return record;
}

function requireUid(uid: string): string {
  const normalized = typeof uid === "string" ? uid.trim() : "";
  if (!normalized) {
    throw new Error("Authenticated user id is required.");
  }
  return normalized;
}

function requireBookableVet(vetId: string): BookableVet {
  const vet = getBookableVet(typeof vetId === "string" ? vetId.trim() : "");
  if (!vet) {
    throw new BookingError("NOT_BOOKABLE", "This veterinarian is not available for online booking.", 404);
  }
  return vet;
}

async function requireFirebaseAdmin(): Promise<Firestore> {
  const admin = await getFirebaseAdmin();
  if (!admin) {
    throw new BookingError("BOOKING_UNAVAILABLE", UNAVAILABLE_MESSAGE, 503);
  }
  return admin.db;
}

function logServiceError(operation: string, error: unknown): void {
  const errorName = error instanceof Error ? error.name : typeof error;
  let errorCode: string | undefined;
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code?: unknown }).code;
    if (typeof code === "string") errorCode = code;
  }
  // Generic context only: never log request bodies, tokens, or credentials.
  console.error(
    `[BookingService] ${operation} failed`,
    errorCode ? { errorName, errorCode } : { errorName },
  );
}

/** Firestore transaction contention (gRPC ABORTED / code 10) after SDK retries. */
function isTransactionAbortedError(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("code" in error)) return false;
  const code = (error as { code?: unknown }).code;
  return code === 10 || code === "10" || code === "ABORTED" || code === "aborted";
}

function normalizeServiceError(operation: string, error: unknown): BookingError {
  if (error instanceof BookingError) return error;
  logServiceError(operation, error);
  return new BookingError("INTERNAL_ERROR", GENERIC_INTERNAL_MESSAGE, 500);
}

async function getAvailabilityInternal(
  vetId: string,
  date: string,
  mode: BookingMode,
  now: Date,
): Promise<AvailabilityResult> {
  const vet = requireBookableVet(vetId);

  if (!parseIsoDate(date) || !isWithinBookingWindow(date, now)) {
    throw new BookingError(
      "INVALID_DATE",
      `Appointments can only be booked from today through ${BOOKING_WINDOW_DAYS} days ahead.`,
      400,
    );
  }

  if (!vet.modes.includes(mode)) {
    throw new BookingError("INVALID_MODE", "This consultation mode is not offered by the selected veterinarian.", 400);
  }

  const db = await requireFirebaseAdmin();
  const existingBookings = await db
    .collection(BOOKINGS_COLLECTION)
    .where("vetId", "==", vet.vetId)
    .where("date", "==", date)
    .get();

  const bookedTimes = new Set<string>();
  for (const doc of existingBookings.docs) {
    const data = doc.data();
    if (!isActiveBookingData(data)) continue;
    const canonicalTime = canonicalizeSlotLabel(asString(data.time));
    if (canonicalTime) bookedTimes.add(canonicalTime);
  }

  const slots = getScheduledSlots(vet.availability, date).filter(
    (slot) => isSlotInFuture(date, slot, now) && !bookedTimes.has(slot),
  );

  return {
    vetId: vet.vetId,
    date,
    mode,
    timezone: DHAKA_TIME_ZONE,
    slots,
  };
}

async function createBookingInternal(
  user: BookingUser,
  input: BookingInput,
  now: Date,
): Promise<BookingRecord> {
  const uid = requireUid(user?.uid ?? "");

  // Defensive validation in the service (never trust route-only validation).
  const parsed = bookingSchema.safeParse(input);
  if (!parsed.success) {
    throw new BookingError("INVALID_INPUT", "Please check the booking details and try again.", 400);
  }
  const { vetId, date, time, mode } = parsed.data;

  const vet = requireBookableVet(vetId);

  if (!parseIsoDate(date) || !isWithinBookingWindow(date, now)) {
    throw new BookingError(
      "INVALID_DATE",
      `Appointments can only be booked from today through ${BOOKING_WINDOW_DAYS} days ahead.`,
      400,
    );
  }

  if (!vet.modes.includes(mode)) {
    throw new BookingError("INVALID_MODE", "This consultation mode is not offered by the selected veterinarian.", 400);
  }

  const canonicalTime = canonicalizeSlotLabel(time);
  if (!canonicalTime) {
    throw new BookingConflictError("That time slot is not available. Please choose another slot.");
  }

  const scheduledSlots = getScheduledSlots(vet.availability, date);
  if (!scheduledSlots.includes(canonicalTime)) {
    throw new BookingConflictError("That time slot is not available. Please choose another slot.");
  }

  if (!isSlotInFuture(date, canonicalTime, now)) {
    throw new BookingConflictError("That time slot has already passed. Please choose another slot.");
  }

  // Sanitize optional free-text fields before persistence.
  const petName = typeof parsed.data.petName === "string" ? sanitizeInput(parsed.data.petName, 60) : "";
  const petSpecies = parsed.data.petSpecies;
  const notes = typeof parsed.data.notes === "string" ? sanitizeInput(parsed.data.notes, 400) : "";

  const db = await requireFirebaseAdmin();
  const bookingsRef = db.collection(BOOKINGS_COLLECTION);
  const slotLocksRef = db.collection(BOOKING_SLOTS_COLLECTION);
  const bookingRef = bookingsRef.doc();
  const lockRef = slotLocksRef.doc(getBookingSlotLockId(vet.vetId, date, canonicalTime));
  const responseTimestamp = new Date().toISOString();

  return db.runTransaction(async (transaction) => {
    // ----- READS (all reads must complete before any write) -----

    // 1. Deterministic slot lock document.
    const lockSnapshot = await transaction.get(lockRef);

    // 2. If a lock exists, inspect the booking it references (stale lock recovery).
    if (lockSnapshot.exists) {
      const lockData = lockSnapshot.data() ?? {};
      const lockedBookingId = asString(lockData.bookingId);
      if (lockedBookingId) {
        const lockedBookingSnapshot = await transaction.get(bookingsRef.doc(lockedBookingId));
        if (lockedBookingSnapshot.exists && isActiveBookingData(lockedBookingSnapshot.data())) {
          throw new BookingConflictError();
        }
      }
      // Lock with missing bookingId, missing booking, or cancelled/declined booking is stale.
    }

    // 3. Existing bookings for this vet + date (catches legacy bookings without locks).
    const existingSnapshot = await transaction.get(
      bookingsRef.where("vetId", "==", vet.vetId).where("date", "==", date),
    );
    for (const doc of existingSnapshot.docs) {
      const data = doc.data();
      if (!isActiveBookingData(data)) continue;
      const existingCanonicalTime = canonicalizeSlotLabel(asString(data.time));
      if (existingCanonicalTime === canonicalTime) {
        throw new BookingConflictError();
      }
    }

    // ----- WRITES -----

    const bookingPayload: DocumentData = {
      ownerId: uid,
      vetId: vet.vetId,
      legacyVetId: vet.legacyId,
      vetName: vet.clinicName,
      doctorName: vet.doctorName,
      date,
      time: canonicalTime,
      mode,
      timezone: DHAKA_TIME_ZONE,
      fee: vet.fee,
      status: "pending",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (petName) bookingPayload.petName = petName;
    if (petSpecies) bookingPayload.petSpecies = petSpecies;
    if (notes) bookingPayload.notes = notes;

    transaction.create(bookingRef, bookingPayload);

    transaction.set(lockRef, {
      bookingId: bookingRef.id,
      vetId: vet.vetId,
      date,
      time: canonicalTime,
      ownerId: uid,
      createdAt: FieldValue.serverTimestamp(),
    });

    const record: BookingRecord = {
      id: bookingRef.id,
      vetId: vet.vetId,
      vetName: vet.clinicName,
      doctorName: vet.doctorName,
      date,
      time: canonicalTime,
      mode,
      timezone: DHAKA_TIME_ZONE,
      fee: vet.fee,
      status: "pending",
      createdAt: responseTimestamp,
      updatedAt: responseTimestamp,
    };
    if (petName) record.petName = petName;
    if (petSpecies) record.petSpecies = petSpecies;
    if (notes) record.notes = notes;

    return record;
  });
}

async function listBookingsInternal(uid: string): Promise<BookingRecord[]> {
  const ownerId = requireUid(uid);
  const db = await requireFirebaseAdmin();

  // Equality-only query avoids requiring a composite index; sort/limit happen in memory.
  const snapshot = await db
    .collection(BOOKINGS_COLLECTION)
    .where("ownerId", "==", ownerId)
    .get();

  const records = snapshot.docs.map((doc) => serializeBooking(doc.id, doc.data()));
  records.sort((a, b) => {
    const aTime = a.createdAt ? Date.parse(a.createdAt) : Number.NEGATIVE_INFINITY;
    const bTime = b.createdAt ? Date.parse(b.createdAt) : Number.NEGATIVE_INFINITY;
    const safeA = Number.isFinite(aTime) ? aTime : Number.NEGATIVE_INFINITY;
    const safeB = Number.isFinite(bTime) ? bTime : Number.NEGATIVE_INFINITY;
    if (safeB !== safeA) return safeB - safeA;
    return b.id.localeCompare(a.id);
  });

  return records.slice(0, MAX_LISTED_BOOKINGS);
}

async function cancelBookingInternal(
  uid: string,
  bookingId: string,
  now: Date,
): Promise<BookingRecord> {
  const ownerId = requireUid(uid);
  if (!bookingIdSchema.safeParse(bookingId).success) {
    throw new BookingError("INVALID_INPUT", "Invalid booking id.", 400);
  }

  const db = await requireFirebaseAdmin();
  const bookingRef = db.collection(BOOKINGS_COLLECTION).doc(bookingId);
  const updatedAtFallback = now.toISOString();

  return db.runTransaction(async (transaction) => {
    // ----- READS -----
    const bookingSnapshot = await transaction.get(bookingRef);
    if (!bookingSnapshot.exists) {
      throw new BookingError("BOOKING_NOT_FOUND", "Booking not found.", 404);
    }

    const data = bookingSnapshot.data() ?? {};
    const bookingOwnerId = asString(data.ownerId);
    if (bookingOwnerId !== ownerId) {
      // Return 404 rather than 403 so booking ids owned by other users are not disclosed.
      throw new BookingError("BOOKING_NOT_FOUND", "Booking not found.", 404);
    }

    const currentStatus = data.status;
    if (currentStatus !== "pending" && currentStatus !== "confirmed") {
      throw new BookingError(
        "BOOKING_NOT_CANCELLABLE",
        "Only pending or confirmed bookings can be cancelled.",
        409,
      );
    }

    const vetId = asString(data.vetId);
    const date = asString(data.date);
    const storedTime = asString(data.time);
    const canonicalTime = canonicalizeSlotLabel(storedTime) ?? storedTime;

    let lockRef: DocumentReference | null = null;
    let lockBookingId: string | null = null;
    if (vetId && date && canonicalTime) {
      lockRef = db
        .collection(BOOKING_SLOTS_COLLECTION)
        .doc(getBookingSlotLockId(vetId, date, canonicalTime));
      const lockSnapshot = await transaction.get(lockRef);
      if (lockSnapshot.exists) {
        lockBookingId = asString(lockSnapshot.data()?.bookingId);
      }
    }

    // ----- WRITES -----
    transaction.update(bookingRef, {
      status: "cancelled",
      updatedAt: FieldValue.serverTimestamp(),
    });

    if (lockRef && lockBookingId === bookingId) {
      transaction.delete(lockRef);
    }

    return serializeBooking(bookingId, {
      ...data,
      status: "cancelled",
      updatedAt: updatedAtFallback,
    });
  });
}

export async function getAvailability(
  vetId: string,
  date: string,
  mode: BookingMode,
  now: Date = new Date(),
): Promise<AvailabilityResult> {
  try {
    return await getAvailabilityInternal(vetId, date, mode, now);
  } catch (error) {
    throw normalizeServiceError("getAvailability", error);
  }
}

export async function createBooking(
  user: BookingUser,
  input: BookingInput,
  now: Date = new Date(),
): Promise<BookingRecord> {
  try {
    return await createBookingInternal(user, input, now);
  } catch (error) {
    if (error instanceof BookingError) throw error;
    if (isTransactionAbortedError(error)) {
      throw new BookingConflictError(
        "That time slot is no longer available. Please choose another slot.",
      );
    }
    throw normalizeServiceError("createBooking", error);
  }
}

export async function listBookings(uid: string): Promise<BookingRecord[]> {
  try {
    return await listBookingsInternal(uid);
  } catch (error) {
    throw normalizeServiceError("listBookings", error);
  }
}

export async function cancelBooking(
  uid: string,
  bookingId: string,
  now: Date = new Date(),
): Promise<BookingRecord> {
  try {
    return await cancelBookingInternal(uid, bookingId, now);
  } catch (error) {
    throw normalizeServiceError("cancelBooking", error);
  }
}

export const BookingService = {
  getAvailability,
  createBooking,
  listBookings,
  cancelBooking,
} as const;
