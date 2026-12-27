/**
 * Asia/Dhaka date and clinic-slot helpers shared by client and route handlers.
 * Bangladesh has used a fixed UTC+06:00 offset with no daylight saving since 2010,
 * so all clinic wall-clock calculations use an explicit +06:00 offset.
 */

export const DHAKA_TIME_ZONE = "Asia/Dhaka";
export const DHAKA_UTC_OFFSET = "+06:00";
export const BOOKING_WINDOW_DAYS = 60;

const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

export interface DhakaDateParts {
  year: number;
  month: number;
  day: number;
}

export interface ParsedSlot {
  /** 0-23 in Asia/Dhaka wall-clock time. */
  hour24: number;
  minute: number;
  /** Canonical display label, e.g. "4:00 PM". */
  canonicalLabel: string;
}

export interface BookingDateWindow {
  min: string;
  max: string;
  today: string;
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function formatIsoDate(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${pad2(month)}-${pad2(day)}`;
}

/** Validate a strict YYYY-MM-DD calendar date. */
export function parseIsoDate(value: string): DhakaDateParts | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    Number.isNaN(check.getTime()) ||
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

/** Current calendar date in Asia/Dhaka as YYYY-MM-DD. */
export function getDhakaToday(now: Date = new Date()): string {
  const dhaka = new Date(now.getTime() + DHAKA_OFFSET_MS);
  return formatIsoDate(dhaka.getUTCFullYear(), dhaka.getUTCMonth() + 1, dhaka.getUTCDate());
}

/** Add whole calendar days to an ISO date without timezone drift. */
export function addIsoDays(isoDate: string, days: number): string | null {
  const parts = parseIsoDate(isoDate);
  if (!parts) return null;
  const next = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + days));
  return formatIsoDate(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate());
}

/** JavaScript weekday (0 = Sunday) for a Dhaka calendar date. */
export function getDhakaWeekday(isoDate: string): number | null {
  const parts = parseIsoDate(isoDate);
  if (!parts) return null;
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();
}

/** Inclusive booking window: today through 60 days ahead in Asia/Dhaka. */
export function getBookingDateWindow(now: Date = new Date()): BookingDateWindow {
  const today = getDhakaToday(now);
  const max = addIsoDays(today, BOOKING_WINDOW_DAYS) ?? today;
  return { min: today, max, today };
}

export function isWithinBookingWindow(isoDate: string, now: Date = new Date()): boolean {
  if (!parseIsoDate(isoDate)) return false;
  const { min, max } = getBookingDateWindow(now);
  return isoDate >= min && isoDate <= max;
}

/** Parse clinic slot labels such as "10:00 AM" or "4:00 PM". */
export function parseSlotLabel(label: string): ParsedSlot | null {
  if (typeof label !== "string") return null;
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(label.trim());
  if (!match) return null;
  const hour12 = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3].toUpperCase();
  if (hour12 < 1 || hour12 > 12 || minute < 0 || minute > 59) return null;
  const hour24 = (hour12 % 12) + (period === "PM" ? 12 : 0);
  return {
    hour24,
    minute,
    canonicalLabel: `${hour12}:${pad2(minute)} ${period}`,
  };
}

export function canonicalizeSlotLabel(label: string): string | null {
  return parseSlotLabel(label)?.canonicalLabel ?? null;
}

/** UTC epoch milliseconds for a Dhaka wall-clock date + slot label. */
export function getSlotTimestamp(isoDate: string, slotLabel: string): number | null {
  const date = parseIsoDate(isoDate);
  const slot = parseSlotLabel(slotLabel);
  if (!date || !slot) return null;
  // Dhaka wall-clock = UTC + 6h, so subtract 6 hours when building the UTC timestamp.
  return Date.UTC(date.year, date.month - 1, date.day, slot.hour24 - 6, slot.minute, 0, 0);
}

export function isSlotInFuture(isoDate: string, slotLabel: string, now: Date = new Date()): boolean {
  const timestamp = getSlotTimestamp(isoDate, slotLabel);
  return timestamp !== null && timestamp > now.getTime();
}

/** Slots scheduled on a given Dhaka weekday, normalized to canonical labels. */
export function getScheduledSlots(
  schedule: { days: number[]; slots: string[] } | null | undefined,
  isoDate: string,
): string[] {
  const weekday = getDhakaWeekday(isoDate);
  if (!schedule || weekday === null || !schedule.days.includes(weekday)) return [];
  const seen = new Set<string>();
  const slots: string[] = [];
  for (const raw of schedule.slots) {
    const canonical = canonicalizeSlotLabel(raw);
    if (canonical && !seen.has(canonical)) {
      seen.add(canonical);
      slots.push(canonical);
    }
  }
  return slots;
}
