"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import {
  CheckCircle2,
  Loader2,
  LogIn,
  LogOut,
  Phone,
  X,
} from "lucide-react";
import { GlassSlideToConfirm } from "@/components/liquid-glass";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { GlassDateReel } from "@/components/liquid-glass/glass-date-reel";
import { toast } from "@/components/liquid-glass/glass-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  getBookableVet,
  type BookableVet,
  type BookingMode,
} from "@/data/bookable-vets";
import type { TranslationDict } from "@/i18n/en";
import {
  getBookingDateWindow,
  getScheduledSlots,
  isSlotInFuture,
} from "@/lib/bangladesh-time";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";

export interface BookingDialogProps {
  vetId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type PetSpecies = "dog" | "cat" | "bird" | "rabbit" | "other";

type BookingStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "declined"
  | "completed";

interface BookingRecord {
  id: string;
  vetId: string;
  vetName: string;
  doctorName: string;
  date: string;
  time: string;
  mode: string;
  timezone?: string;
  fee?: number;
  petName?: string;
  petSpecies?: string;
  notes?: string;
  status: BookingStatus;
  createdAt?: string | null;
  updatedAt?: string | null;
}

interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

type BookingErrorKey =
  | "authRequired"
  | "invalidInput"
  | "notBookable"
  | "invalidDate"
  | "invalidMode"
  | "slotUnavailable"
  | "rateLimited"
  | "unavailable"
  | "bookingNotFound"
  | "bookingNotCancellable"
  | "generic";

type AvailabilityErrorKind =
  | "authRequired"
  | "unavailable"
  | "rateLimited"
  | "invalidDate"
  | "invalidMode"
  | "notBookable"
  | "generic";

type AvailabilityResult =
  | { status: "ready"; slots: string[] }
  | { status: "error"; kind: AvailabilityErrorKind };

const PET_SPECIES_OPTIONS = [
  { value: "dog", labelKey: "speciesDog" },
  { value: "cat", labelKey: "speciesCat" },
  { value: "bird", labelKey: "speciesBird" },
  { value: "rabbit", labelKey: "speciesRabbit" },
  { value: "other", labelKey: "speciesOther" },
] as const satisfies ReadonlyArray<{
  value: PetSpecies;
  labelKey:
    | "speciesDog"
    | "speciesCat"
    | "speciesBird"
    | "speciesRabbit"
    | "speciesOther";
}>;

const BOOKING_STATUSES: readonly BookingStatus[] = [
  "pending",
  "confirmed",
  "cancelled",
  "declined",
  "completed",
];

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[#3291FF]";

const FIELD_CLASS =
  "mt-1.5 min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-600/30";

const emptySubscribe = () => () => {};

class BookingRequestError extends Error {
  readonly serverMessage?: string;

  constructor(message: string, serverMessage?: string) {
    super(message);
    this.name = "BookingRequestError";
    this.serverMessage = serverMessage;
  }
}

function isPetSpecies(value: string): value is PetSpecies {
  return PET_SPECIES_OPTIONS.some((option) => option.value === value);
}

function isBookingStatus(value: unknown): value is BookingStatus {
  return (
    typeof value === "string" &&
    (BOOKING_STATUSES as readonly string[]).includes(value)
  );
}

function isBookingRecord(value: unknown): value is BookingRecord {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.vetId === "string" &&
    typeof record.date === "string" &&
    typeof record.time === "string" &&
    isBookingStatus(record.status)
  );
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: unknown }).name === "AbortError"
  );
}

function firebaseErrorCode(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code?: unknown }).code;
    if (typeof code === "string") return code;
  }
  return "";
}

async function readJsonSafe<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

async function readApiError(
  response: Response,
): Promise<{ code?: string; error?: string }> {
  const body = await readJsonSafe<{ code?: unknown; error?: unknown }>(response);
  return {
    code: typeof body?.code === "string" ? body.code : undefined,
    error: typeof body?.error === "string" ? body.error : undefined,
  };
}

function bookingErrorKeyFromCode(code: string | undefined): BookingErrorKey | null {
  switch (code) {
    case "AUTH_REQUIRED":
      return "authRequired";
    case "INVALID_INPUT":
      return "invalidInput";
    case "NOT_BOOKABLE":
      return "notBookable";
    case "INVALID_DATE":
      return "invalidDate";
    case "INVALID_MODE":
      return "invalidMode";
    case "SLOT_UNAVAILABLE":
      return "slotUnavailable";
    case "RATE_LIMITED":
      return "rateLimited";
    case "BOOKING_UNAVAILABLE":
      return "unavailable";
    case "BOOKING_NOT_FOUND":
      return "bookingNotFound";
    case "BOOKING_NOT_CANCELLABLE":
      return "bookingNotCancellable";
    default:
      return null;
  }
}

function bookingErrorKeyFromStatus(status: number): BookingErrorKey | null {
  switch (status) {
    case 400:
    case 422:
      return "invalidInput";
    case 401:
      return "authRequired";
    case 409:
      return "slotUnavailable";
    case 429:
      return "rateLimited";
    case 503:
      return "unavailable";
    default:
      return null;
  }
}

function resolveBookingErrorKey(
  code: string | undefined,
  status: number,
): BookingErrorKey {
  return (
    bookingErrorKeyFromCode(code) ??
    bookingErrorKeyFromStatus(status) ??
    "generic"
  );
}

function classifyAvailabilityError(
  status: number,
  code: string | undefined,
): AvailabilityErrorKind {
  if (status === 401 || code === "AUTH_REQUIRED") return "authRequired";
  if (status === 503 || code === "BOOKING_UNAVAILABLE") return "unavailable";
  if (status === 429 || code === "RATE_LIMITED") return "rateLimited";
  if (code === "INVALID_DATE") return "invalidDate";
  if (code === "INVALID_MODE") return "invalidMode";
  if (code === "NOT_BOOKABLE") return "notBookable";
  return "generic";
}

function availabilityErrorMessage(
  kind: AvailabilityErrorKind,
  t: TranslationDict,
): string {
  switch (kind) {
    case "authRequired":
      return t.booking.errors.authRequired;
    case "rateLimited":
      return t.booking.errors.rateLimited;
    case "invalidDate":
      return t.booking.errors.invalidDate;
    case "invalidMode":
      return t.booking.errors.invalidMode;
    case "notBookable":
      return t.booking.errors.notBookable;
    case "unavailable":
      return t.booking.errors.unavailable;
    case "generic":
    default:
      return t.booking.slotsError;
  }
}

function statusLabel(status: BookingStatus, t: TranslationDict): string {
  switch (status) {
    case "confirmed":
      return t.booking.statusConfirmed;
    case "cancelled":
      return t.booking.statusCancelled;
    case "declined":
      return t.booking.statusDeclined;
    case "completed":
      return t.booking.statusCompleted;
    case "pending":
    default:
      return t.booking.statusPending;
  }
}

/** Static schedule preview; never presented as live availability. */
function SlotPreviewList({
  slots,
  noSlotsLabel,
}: {
  slots: string[];
  noSlotsLabel: string;
}) {
  if (slots.length === 0) {
    return <p className="text-sm text-muted-foreground">{noSlotsLabel}</p>;
  }
  return (
    <ul className="grid grid-cols-2 gap-2">
      {slots.map((slot) => (
        <li
          key={slot}
          className="flex min-h-11 items-center justify-center rounded-xl border border-dashed border-border bg-muted/40 px-2 py-2 text-center text-sm text-muted-foreground"
        >
          {slot}
        </li>
      ))}
    </ul>
  );
}

function BookingLoadingRow({ label }: { label: string }) {
  return (
    <p
      role="status"
      aria-live="polite"
      className="flex items-center gap-2 text-sm text-muted-foreground"
    >
      <Loader2 aria-hidden className="size-4 shrink-0 motion-safe:animate-spin" />
      <span className="min-w-0">{label}</span>
    </p>
  );
}

/**
 * Booking dialog body. Mounted only while the dialog is open (and keyed by vet)
 * so every open starts from fresh transient state.
 */
function BookingDialogBody({
  vet,
  onOpenChange,
}: {
  vet: BookableVet;
  onOpenChange: (open: boolean) => void;
}) {
  const { t, locale } = useLanguage();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const [mode, setMode] = useState<BookingMode>(() =>
    vet.modes.includes("clinic") ? "clinic" : vet.modes[0],
  );
  const [dateChoice, setDateChoice] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [petName, setPetName] = useState("");
  const [petSpecies, setPetSpecies] = useState<PetSpecies | "">("");
  const [notes, setNotes] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState<BookingRecord | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [signingIn, setSigningIn] = useState(false);

  const [availability, setAvailability] = useState<{
    key: string;
    result: AvailabilityResult;
  } | null>(null);

  const [myBookings, setMyBookings] = useState<{
    uid: string;
    list: BookingRecord[];
  } | null>(null);
  const [bookingsRefreshKey, setBookingsRefreshKey] = useState(0);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  // Booking window is computed on the client after hydration so SSR markup stays deterministic.
  const dateWindow = useMemo(
    () => (mounted ? getBookingDateWindow() : null),
    [mounted],
  );
  const date = dateChoice ?? dateWindow?.today ?? null;

  const previewSlots = useMemo(() => {
    if (!date) return [];
    return getScheduledSlots(vet.availability, date).filter((slot) =>
      isSlotInFuture(date, slot),
    );
  }, [vet, date]);

  // Keep the latest auth user in a subscription scoped to the open dialog.
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const auth = getFirebaseAuth();
    if (!auth) {
      const timer = window.setTimeout(() => setAuthReady(true), 0);
      return () => window.clearTimeout(timer);
    }
    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        setUser(
          firebaseUser
            ? {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName,
              }
            : null,
        );
        if (!firebaseUser) {
          setMyBookings(null);
          setAvailability(null);
          setSelectedSlot(null);
          setSubmitError(null);
        }
        setAuthReady(true);
      },
      () => {
        setAuthReady(true);
      },
    );
    return unsubscribe;
  }, []);

  const requestKey =
    isFirebaseConfigured && authReady && user && date
      ? `${user.uid}|${date}|${mode}|${refreshKey}`
      : null;

  // Live slot availability for signed-in users.
  useEffect(() => {
    if (!requestKey || !date) return;
    const auth = getFirebaseAuth();
    const currentUser = auth?.currentUser;
    if (!currentUser) return;

    const controller = new AbortController();
    let cancelled = false;
    const url = `/api/vets/${encodeURIComponent(vet.vetId)}/availability?date=${encodeURIComponent(date)}&mode=${encodeURIComponent(mode)}`;

    const load = async () => {
      try {
        let token = await currentUser.getIdToken();
        let response = await fetch(url, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
          cache: "no-store",
        });
        if (response.status === 401) {
          token = await currentUser.getIdToken(true);
          response = await fetch(url, {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
            cache: "no-store",
          });
        }
        if (cancelled) return;

        if (response.ok) {
          const body = await readJsonSafe<{ slots?: unknown }>(response);
          if (cancelled) return;
          const rawSlots =
            body && Array.isArray(body.slots) ? body.slots : [];
          const slots = rawSlots.filter(
            (slot): slot is string =>
              typeof slot === "string" && slot.trim().length > 0,
          );
          setAvailability({
            key: requestKey,
            result: { status: "ready", slots },
          });
          setSelectedSlot((previous) =>
            previous && !slots.includes(previous) ? null : previous,
          );
          return;
        }

        const errorBody = await readApiError(response);
        if (cancelled) return;
        setAvailability({
          key: requestKey,
          result: {
            status: "error",
            kind: classifyAvailabilityError(response.status, errorBody.code),
          },
        });
        setSelectedSlot(null);
      } catch (error) {
        if (cancelled || isAbortError(error)) return;
        setAvailability({
          key: requestKey,
          result: { status: "error", kind: "generic" },
        });
      }
    };

    void load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [requestKey, date, mode, vet.vetId]);

  const bookingsUid =
    isFirebaseConfigured && authReady && user ? user.uid : null;

  // Upcoming booking requests for the signed-in user (silently omitted if unavailable).
  useEffect(() => {
    if (!bookingsUid) return;
    const auth = getFirebaseAuth();
    const currentUser = auth?.currentUser;
    if (!currentUser) return;

    const controller = new AbortController();
    let cancelled = false;

    const load = async () => {
      try {
        let token = await currentUser.getIdToken();
        let response = await fetch("/api/bookings", {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
          cache: "no-store",
        });
        if (response.status === 401) {
          token = await currentUser.getIdToken(true);
          response = await fetch("/api/bookings", {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
            cache: "no-store",
          });
        }
        if (cancelled) return;
        if (!response.ok) {
          setMyBookings(null);
          return;
        }
        const body = await readJsonSafe<{ bookings?: unknown }>(response);
        if (cancelled) return;
        const list =
          body && Array.isArray(body.bookings)
            ? body.bookings.filter(isBookingRecord)
            : [];
        setMyBookings({ uid: bookingsUid, list });
      } catch (error) {
        if (cancelled || isAbortError(error)) return;
        setMyBookings(null);
      }
    };

    void load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [bookingsUid, bookingsRefreshKey]);

  const currentAvailability =
    requestKey && availability?.key === requestKey ? availability.result : null;
  const liveSlots =
    currentAvailability?.status === "ready"
      ? currentAvailability.slots
      : null;
  const liveLoading =
    isFirebaseConfigured &&
    authReady &&
    user !== null &&
    currentAvailability === null;

  const upcomingBookings = useMemo(() => {
    if (!myBookings || !bookingsUid || myBookings.uid !== bookingsUid) {
      return [];
    }
    return myBookings.list.filter(
      (booking) =>
        booking.status === "pending" || booking.status === "confirmed",
    );
  }, [myBookings, bookingsUid]);
  const showMyBookings =
    myBookings !== null &&
    bookingsUid !== null &&
    myBookings.uid === bookingsUid;

  const petNameTrimmed = petName.trim();
  const notesTrimmed = notes.trim();
  const petNameValid =
    petNameTrimmed.length >= 1 && petNameTrimmed.length <= 60;
  const dateValid =
    date !== null &&
    dateWindow !== null &&
    date >= dateWindow.min &&
    date <= dateWindow.max;
  const slotSelected =
    selectedSlot !== null &&
    liveSlots !== null &&
    liveSlots.includes(selectedSlot);
  const slideDisabled =
    !isFirebaseConfigured ||
    !authReady ||
    !user ||
    liveLoading ||
    !dateValid ||
    !slotSelected ||
    !petNameValid ||
    petSpecies === "" ||
    submitting ||
    bookingResult !== null;

  function handleModeChange(next: BookingMode) {
    if (!vet.modes.includes(next) || next === mode) return;
    setMode(next);
    setSelectedSlot(null);
    setSubmitError(null);
  }

  function handleDateChange(next: string | null) {
    if (!next || !dateWindow) return;
    if (next < dateWindow.min || next > dateWindow.max) return;
    setDateChoice(next);
    setSelectedSlot(null);
    setSubmitError(null);
  }

  function handleSlotToggle(slot: string) {
    setSelectedSlot((previous) => (previous === slot ? null : slot));
    setSubmitError(null);
  }

  async function handleSignIn() {
    const auth = getFirebaseAuth();
    if (!auth) {
      toast.error(t.booking.notConfiguredTitle, {
        description: t.booking.notConfiguredBody,
      });
      return;
    }
    setSigningIn(true);
    try {
      const credential = await signInWithPopup(auth, new GoogleAuthProvider());
      const firebaseUser = credential.user;
      setUser({
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName,
      });
      setAuthReady(true);
    } catch (error) {
      const code = firebaseErrorCode(error);
      if (
        code === "auth/popup-closed-by-user" ||
        code === "auth/cancelled-popup-request" ||
        code === "auth/user-cancelled"
      ) {
        // The visitor closed the popup; leave the sign-in panel as it was.
      } else if (
        code === "auth/operation-not-allowed" ||
        code === "auth/unauthorized-domain"
      ) {
        toast.error(t.booking.notConfiguredTitle, {
          description: t.booking.notConfiguredBody,
        });
      } else if (code === "auth/network-request-failed") {
        toast.error(t.booking.errors.unavailable);
      } else {
        toast.error(t.booking.errors.generic);
      }
    } finally {
      setSigningIn(false);
    }
  }

  async function handleSignOut() {
    const auth = getFirebaseAuth();
    if (!auth) return;
    try {
      await signOut(auth);
      setUser(null);
      setMyBookings(null);
      setAvailability(null);
      setSelectedSlot(null);
      setSubmitError(null);
    } catch {
      toast.error(t.booking.errors.generic);
    }
  }

  async function handleConfirm(): Promise<void> {
    if (submitting) {
      throw new BookingRequestError(t.booking.errors.generic);
    }
    if (
      !date ||
      !selectedSlot ||
      petSpecies === "" ||
      !petNameValid ||
      !dateWindow ||
      date < dateWindow.min ||
      date > dateWindow.max
    ) {
      throw new BookingRequestError(t.booking.errors.invalidInput);
    }
    const auth = getFirebaseAuth();
    const currentUser = auth?.currentUser;
    if (!isFirebaseConfigured || !currentUser) {
      throw new BookingRequestError(t.booking.errors.authRequired);
    }

    setSubmitting(true);
    setSubmitError(null);

    const payload: Record<string, string> = {
      vetId: vet.vetId,
      date,
      time: selectedSlot,
      mode,
      petName: petNameTrimmed,
      petSpecies,
    };
    if (notesTrimmed) payload.notes = notesTrimmed;

    const postBooking = (token: string) =>
      fetch("/api/bookings", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

    try {
      let token = await currentUser.getIdToken();
      let response = await postBooking(token);
      if (response.status === 401) {
        token = await currentUser.getIdToken(true);
        response = await postBooking(token);
      }

      if (!response.ok) {
        const errorBody = await readApiError(response);
        const key = resolveBookingErrorKey(errorBody.code, response.status);
        if (key === "slotUnavailable") {
          // The slot was just taken: clear the choice and reload live availability.
          setSelectedSlot(null);
          setRefreshKey((value) => value + 1);
        }
        throw new BookingRequestError(
          t.booking.errors[key] || t.booking.errors.generic,
          errorBody.error,
        );
      }

      const body = await readJsonSafe<{ booking?: unknown }>(response);
      if (!body || !isBookingRecord(body.booking)) {
        throw new BookingRequestError(t.booking.errors.generic);
      }

      const booking = body.booking;
      setBookingResult(booking);
      setSelectedSlot(null);
      setPetName("");
      setPetSpecies("");
      setNotes("");
      setSubmitError(null);
      toast.success(t.booking.slideSuccess);
      setRefreshKey((value) => value + 1);
      setBookingsRefreshKey((value) => value + 1);
    } finally {
      setSubmitting(false);
    }
  }

  function handleConfirmError(error: unknown) {
    const message =
      error instanceof BookingRequestError
        ? error.message || error.serverMessage || t.booking.errors.generic
        : t.booking.errors.generic;
    setSubmitError(message);
    toast.error(message);
  }

  async function handleCancelBooking(bookingId: string) {
    if (!window.confirm(t.booking.cancelConfirm)) return;
    const auth = getFirebaseAuth();
    const currentUser = auth?.currentUser;
    if (!currentUser) {
      toast.error(t.booking.errors.authRequired);
      return;
    }
    setCancellingId(bookingId);
    const patchBooking = (token: string) =>
      fetch(`/api/bookings/${encodeURIComponent(bookingId)}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "cancel" }),
      });
    try {
      let token = await currentUser.getIdToken();
      let response = await patchBooking(token);
      if (response.status === 401) {
        token = await currentUser.getIdToken(true);
        response = await patchBooking(token);
      }
      if (!response.ok) {
        const errorBody = await readApiError(response);
        const key = resolveBookingErrorKey(errorBody.code, response.status);
        toast.error(t.booking.errors[key] || t.booking.errors.generic);
        return;
      }
      const body = await readJsonSafe<{ booking?: unknown }>(response);
      const updated = body && isBookingRecord(body.booking) ? body.booking : null;
      const uid = currentUser.uid;
      setMyBookings((previous) => {
        if (!previous || previous.uid !== uid) return previous;
        return {
          uid: previous.uid,
          list: previous.list.map((booking) =>
            booking.id === bookingId
              ? updated
                ? { ...booking, ...updated }
                : { ...booking, status: "cancelled" as const }
              : booking,
          ),
        };
      });
      toast.success(t.booking.statusCancelled);
      setRefreshKey((value) => value + 1);
      setBookingsRefreshKey((value) => value + 1);
    } catch {
      toast.error(t.booking.errors.generic);
    } finally {
      setCancellingId(null);
    }
  }

  const showPreview =
    !isFirebaseConfigured || (authReady && user === null);
  const showLive = isFirebaseConfigured && authReady && user !== null;
  const reelLocale = locale === "bn" ? "bn-BD" : "en-GB";
  const hasResult = bookingResult !== null;

  return (
    <GlassDialogContent>
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <GlassDialogTitle>{t.booking.title}</GlassDialogTitle>
          <GlassDialogDescription>{t.booking.subtitle}</GlassDialogDescription>
        </div>
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          aria-label={t.emergency.close}
          className={`inline-flex size-11 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-foreground/10 ${FOCUS_RING}`}
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>

      <div className="-mx-1 min-h-0 overflow-y-auto overscroll-contain px-1">
        {hasResult && bookingResult ? (
          <section
            aria-labelledby="booking-success-title"
            className="rounded-2xl border border-emerald-600/30 bg-emerald-600/10 p-4"
          >
            <div className="flex items-start gap-3">
              <span
                aria-hidden
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-emerald-600/15 text-emerald-700 dark:text-emerald-300"
              >
                <CheckCircle2 className="size-6" />
              </span>
              <div className="min-w-0 flex-1">
                <h3
                  id="booking-success-title"
                  className="text-base font-semibold text-emerald-950 dark:text-emerald-100"
                >
                  {t.booking.successTitle}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-emerald-900/85 dark:text-emerald-100/85">
                  {t.booking.successBody}
                </p>
                <span
                  className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    bookingResult.status === "confirmed"
                      ? "bg-emerald-600/15 text-emerald-800 dark:text-emerald-200"
                      : "bg-amber-600/15 text-amber-900 dark:text-amber-200"
                  }`}
                >
                  {statusLabel(bookingResult.status, t)}
                </span>
              </div>
            </div>

            <dl className="mt-3 space-y-2 rounded-xl border border-border/70 bg-background/75 p-3 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                <dt className="text-xs text-muted-foreground">
                  {t.booking.bookingId}
                </dt>
                <dd className="min-w-0 break-all text-right font-mono text-xs font-semibold">
                  {bookingResult.id}
                </dd>
              </div>
              <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                <dt className="text-xs text-muted-foreground">
                  {t.booking.doctor}
                </dt>
                <dd className="min-w-0 break-words text-right text-xs font-medium">
                  {bookingResult.doctorName || vet.doctorName}
                </dd>
              </div>
              <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                <dt className="text-xs text-muted-foreground">
                  {t.booking.clinic}
                </dt>
                <dd className="min-w-0 break-words text-right text-xs font-medium">
                  {bookingResult.vetName || vet.clinicName}
                </dd>
              </div>
              <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                <dt className="text-xs text-muted-foreground">
                  {t.booking.dateLabel}
                </dt>
                <dd className="min-w-0 text-right text-xs font-medium">
                  {bookingResult.date} · {bookingResult.time}
                </dd>
              </div>
            </dl>
          </section>
        ) : (
          <div className="space-y-4">
            {/* Vet summary */}
            <div className="rounded-2xl border border-border/70 bg-background/60 p-3.5">
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2.5 gap-y-1.5 text-sm">
                <dt className="text-muted-foreground">{t.booking.doctor}</dt>
                <dd className="min-w-0">
                  <span className="font-semibold break-words">
                    {vet.doctorName}
                  </span>
                  <span className="block text-xs text-muted-foreground break-words">
                    {vet.specialty}
                  </span>
                </dd>
                <dt className="text-muted-foreground">{t.booking.clinic}</dt>
                <dd className="min-w-0 break-words">
                  <span className="font-medium">{vet.clinicName}</span>
                  <span className="block text-xs text-muted-foreground">
                    {vet.city}
                  </span>
                </dd>
                <dt className="text-muted-foreground">{t.booking.fee}</dt>
                <dd className="min-w-0 font-semibold">
                  ৳{vet.fee.toLocaleString("en-US")}
                </dd>
              </dl>
              <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                {t.booking.feeNote}
              </p>
            </div>

            {/* Consultation mode */}
            <div>
              <h3 id="booking-mode-label" className="text-sm font-semibold">
                {t.booking.modeLabel}
              </h3>
              <div
                role="radiogroup"
                aria-labelledby="booking-mode-label"
                className={`mt-2 grid gap-2 ${
                  vet.modes.length > 1 ? "grid-cols-2" : "grid-cols-1"
                }`}
              >
                {vet.modes.map((option) => {
                  const selected = mode === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleModeChange(option)}
                      className={`inline-flex min-h-11 w-full items-center justify-center rounded-xl border px-2.5 py-2 text-center text-sm leading-snug transition-colors ${FOCUS_RING} ${
                        selected
                          ? "border-emerald-600 bg-emerald-600/15 font-semibold text-emerald-800 dark:border-emerald-400 dark:text-emerald-200"
                          : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      {option === "online"
                        ? t.booking.modeOnline
                        : t.booking.modeClinic}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Date (Asia/Dhaka) */}
            <div>
              <h3 id="booking-date-label" className="text-sm font-semibold">
                {t.booking.dateLabel}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {t.booking.dateHint}
              </p>
              <div className="mt-2 w-full min-w-0 overflow-x-auto rounded-2xl border border-border/70 bg-background/50 px-2 py-1">
                {mounted && dateWindow && date ? (
                  <div className="mx-auto w-max">
                    <GlassDateReel
                      mode="date"
                      value={date}
                      onValueChange={handleDateChange}
                      min={dateWindow.min}
                      max={dateWindow.max}
                      locale={reelLocale}
                      aria-label={t.booking.dateLabel}
                    />
                  </div>
                ) : (
                  <div aria-hidden className="h-[242px]" />
                )}
              </div>
            </div>

            {/* Slots */}
            <div>
              <h3 className="text-sm font-semibold">{t.booking.slotLabel}</h3>
              <div className="mt-2 space-y-2">
                {showPreview && date && (
                  <>
                    <SlotPreviewList
                      slots={previewSlots}
                      noSlotsLabel={t.booking.noSlots}
                    />
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {t.booking.slotPreviewNote}
                    </p>
                  </>
                )}

                {showPreview && !date && (
                  <BookingLoadingRow label={t.booking.loadingSlots} />
                )}

                {!showPreview && !showLive && (
                  <BookingLoadingRow label={t.booking.loadingSlots} />
                )}

                {showLive && currentAvailability === null && (
                  <BookingLoadingRow label={t.booking.loadingSlots} />
                )}

                {showLive &&
                  currentAvailability?.status === "error" &&
                  (currentAvailability.kind === "unavailable" ? (
                    <div
                      role="alert"
                      className="rounded-xl border border-amber-600/30 bg-amber-600/10 p-3"
                    >
                      <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                        {t.booking.notConfiguredTitle}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-amber-900/85 dark:text-amber-200/85">
                        {t.booking.notConfiguredBody}
                      </p>
                    </div>
                  ) : (
                    <p
                      role="alert"
                      className="text-sm font-medium text-rose-700 dark:text-rose-300"
                    >
                      {availabilityErrorMessage(currentAvailability.kind, t)}
                    </p>
                  ))}

                {showLive &&
                  currentAvailability?.status === "ready" &&
                  (currentAvailability.slots.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {t.booking.noSlots}
                    </p>
                  ) : (
                    <>
                      <div
                        role="group"
                        aria-label={t.booking.slotLabel}
                        className="grid grid-cols-2 gap-2"
                      >
                        {currentAvailability.slots.map((slot) => {
                          const selected = selectedSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => handleSlotToggle(slot)}
                              className={`inline-flex min-h-11 w-full items-center justify-center rounded-xl border px-2 py-2 text-center text-sm transition-colors ${FOCUS_RING} ${
                                selected
                                  ? "border-emerald-600 bg-emerald-600/15 font-semibold text-emerald-800 dark:border-emerald-400 dark:text-emerald-200"
                                  : "border-border bg-background text-foreground hover:bg-muted"
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                      {selectedSlot && liveSlots?.includes(selectedSlot) && (
                        <p
                          aria-live="polite"
                          className="text-xs text-muted-foreground"
                        >
                          {t.booking.selectedSlot}:{" "}
                          <span className="font-semibold text-foreground">
                            {selectedSlot}
                          </span>
                        </p>
                      )}
                    </>
                  ))}
              </div>
            </div>

            {/* Auth */}
            <div>
              {!isFirebaseConfigured ? (
                <div className="rounded-2xl border border-amber-600/30 bg-amber-600/10 p-3.5">
                  <h3 className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                    {t.booking.notConfiguredTitle}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-amber-900/85 dark:text-amber-200/85">
                    {t.booking.notConfiguredBody}
                  </p>
                  <a
                    href="tel:16358"
                    className={`mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 ${FOCUS_RING}`}
                  >
                    <Phone aria-hidden className="size-4 shrink-0" />
                    <span>{t.booking.callHelpline}</span>
                  </a>
                </div>
              ) : !authReady ? (
                <div
                  aria-busy="true"
                  className="rounded-2xl border border-border/70 bg-background/60 p-3.5"
                >
                  <BookingLoadingRow label={t.booking.loadingSlots} />
                </div>
              ) : user ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 bg-background/60 px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground">
                      {t.booking.signedInAs}
                    </p>
                    <p className="text-sm font-medium break-words">
                      {user.displayName || user.email || user.uid}
                    </p>
                    {user.displayName && user.email ? (
                      <p className="text-xs break-all text-muted-foreground">
                        {user.email}
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      void handleSignOut();
                    }}
                    className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted ${FOCUS_RING}`}
                  >
                    <LogOut aria-hidden className="size-3.5 shrink-0" />
                    <span>{t.booking.signOut}</span>
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl border border-border/70 bg-background/60 p-3.5">
                  <h3 className="text-sm font-semibold">
                    {t.booking.signInTitle}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {t.booking.signInBody}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      void handleSignIn();
                    }}
                    disabled={signingIn}
                    aria-busy={signingIn}
                    className={`mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-foreground px-4 text-sm font-semibold text-background transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS_RING}`}
                  >
                    <LogIn aria-hidden className="size-4 shrink-0" />
                    <span>
                      {signingIn
                        ? t.booking.signingIn
                        : t.booking.signInGoogle}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Booking details */}
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="booking-pet-name"
                  className="block text-sm font-medium"
                >
                  {t.booking.petName}
                </label>
                <input
                  id="booking-pet-name"
                  name="petName"
                  type="text"
                  value={petName}
                  onChange={(event) => {
                    setPetName(event.target.value);
                    setSubmitError(null);
                  }}
                  maxLength={60}
                  required
                  autoComplete="off"
                  placeholder={t.booking.petNamePlaceholder}
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="booking-pet-species"
                  className="block text-sm font-medium"
                >
                  {t.booking.petSpecies}
                </label>
                <select
                  id="booking-pet-species"
                  name="petSpecies"
                  value={petSpecies}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (isPetSpecies(value)) {
                      setPetSpecies(value);
                      setSubmitError(null);
                    }
                  }}
                  required
                  className={FIELD_CLASS}
                >
                  <option value="" disabled>
                    {t.booking.petSpecies}
                  </option>
                  {PET_SPECIES_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {t.booking[option.labelKey]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="block text-sm font-medium"
                >
                  {t.booking.notes}
                </label>
                <textarea
                  id="booking-notes"
                  name="notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  maxLength={400}
                  rows={3}
                  placeholder={t.booking.notesPlaceholder}
                  className={`${FIELD_CLASS} min-h-20 resize-y py-2`}
                />
              </div>
            </div>

            {/* Slide to confirm */}
            <div className="space-y-2">
              <GlassSlideToConfirm
                onConfirm={handleConfirm}
                onConfirmError={handleConfirmError}
                pendingLabel={t.booking.slidePending}
                successLabel={t.booking.slideSuccess}
                errorLabel={t.booking.slideError}
                resetAfter={0}
                disabled={slideDisabled}
                fillClassName="bg-emerald-600 text-white"
                size="md"
                className="data-[state=pending]:opacity-100!"
              >
                {t.booking.slideLabel}
              </GlassSlideToConfirm>
              {slideDisabled && !submitting && (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {t.booking.slideDisabledHint}
                </p>
              )}
              {submitError && (
                <p
                  role="alert"
                  className="text-sm font-medium text-rose-700 dark:text-rose-300"
                >
                  {submitError}
                </p>
              )}
            </div>

            {/* Upcoming requests for the signed-in user */}
            {showMyBookings && (
              <section
                aria-labelledby="booking-my-requests"
                className="rounded-2xl border border-border/70 bg-background/50 p-3.5"
              >
                <h3 id="booking-my-requests" className="text-sm font-semibold">
                  {t.booking.myBookings}
                </h3>
                {upcomingBookings.length === 0 ? (
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {t.booking.noBookings}
                  </p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {upcomingBookings.map((booking) => {
                      const cancelling = cancellingId === booking.id;
                      const confirmed = booking.status === "confirmed";
                      return (
                        <li
                          key={booking.id}
                          className="rounded-xl border border-border/70 bg-background/70 p-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-medium break-words">
                                {booking.vetName || vet.clinicName}
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {booking.date} · {booking.time}
                              </p>
                              {booking.doctorName ? (
                                <p className="text-xs break-words text-muted-foreground">
                                  {t.booking.doctor}: {booking.doctorName}
                                </p>
                              ) : null}
                            </div>
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                confirmed
                                  ? "bg-emerald-600/15 text-emerald-800 dark:text-emerald-200"
                                  : "bg-amber-600/15 text-amber-900 dark:text-amber-200"
                              }`}
                            >
                              {statusLabel(booking.status, t)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              void handleCancelBooking(booking.id);
                            }}
                            disabled={cancelling || cancellingId !== null}
                            className={`mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-border bg-background px-3 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-600/10 disabled:cursor-not-allowed disabled:opacity-50 dark:text-rose-300 ${FOCUS_RING}`}
                          >
                            {cancelling
                              ? t.booking.cancelling
                              : t.booking.cancel}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            )}
          </div>
        )}
      </div>

      {hasResult && (
        <GlassDialogFooter>
          <GlassDialogClose
            variant="solid"
            className="w-full"
            onClick={() => onOpenChange(false)}
          >
            {t.booking.done}
          </GlassDialogClose>
        </GlassDialogFooter>
      )}
    </GlassDialogContent>
  );
}

export function BookingDialog({
  vetId,
  open,
  onOpenChange,
}: BookingDialogProps) {
  const vet = getBookableVet(vetId);
  if (!vet) return null;

  return (
    <GlassDialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <BookingDialogBody key={vet.vetId} vet={vet} onOpenChange={onOpenChange} />
      ) : null}
    </GlassDialog>
  );
}
