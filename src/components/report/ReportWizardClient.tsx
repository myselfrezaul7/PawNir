"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  Cat,
  CheckCircle2,
  ChevronRight,
  Dog,
  ExternalLink,
  Info,
  Loader2,
  MapPin,
  PawPrint,
  Phone,
  Shield,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { GlassButton, GlassSlideToConfirm } from "@/components/liquid-glass";
import { toast } from "@/components/liquid-glass/glass-toast";
import { ShareButton } from "@/components/shared/ShareButton";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { LOST_REPORTS, type LostFoundReport } from "@/data/lost-reports";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_PHOTO_BYTES,
  compressReportPhoto,
  isVideoFile,
} from "@/lib/image-compress";

const LocationPicker = dynamic(
  () => import("@/components/report/LocationPicker").then((m) => m.LocationPicker),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[280px] w-full animate-pulse items-center justify-center rounded-2xl border border-border bg-muted text-sm font-medium text-muted-foreground sm:h-[310px]">
        Loading Bangladesh map…
      </div>
    ),
  },
);

type Situation = "lost" | "found" | "injured";
type Species = "dog" | "cat" | "other";
type Urgency = "critical" | "urgent" | "standard";

interface SelectedPhoto {
  id: string;
  file: File;
  previewUrl: string;
  sizeBytes: number;
}

const MAX_TOTAL_BYTES = MAX_PHOTO_BYTES; // 5 MB strict cap
const ALLOWED_TYPES = ALLOWED_IMAGE_TYPES;
const DRAFT_KEY = "pawnir_report_draft_v1";

interface ReportDraft {
  step: number;
  situation: Situation;
  species: Species;
  urgency: Urgency;
  area: string;
  city: string;
  coords: { lat: number; lng: number };
  hasPinned: boolean;
  title: string;
  description: string;
  contactName: string;
  contactPhone: string;
}

function formatMb(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(2);
}

const SITUATION_CARDS: Array<{
  value: Situation;
  icon: typeof AlertTriangle;
  iconBg: string;
  activeBorder: string;
}> = [
  {
    value: "lost",
    icon: Shield,
    iconBg: "bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-300",
    activeBorder: "border-orange-500 bg-orange-500/10 shadow-lg shadow-orange-500/10",
  },
  {
    value: "found",
    icon: PawPrint,
    iconBg: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300",
    activeBorder: "border-emerald-600 bg-emerald-600/10 shadow-lg shadow-emerald-600/10",
  },
  {
    value: "injured",
    icon: AlertTriangle,
    iconBg: "bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300",
    activeBorder: "border-rose-600 bg-rose-600/10 shadow-lg shadow-rose-600/10",
  },
];

export function ReportWizardClient() {
  const { t } = useLanguage();
  const { profile, localReports, addImpact, addSubmittedReport } = useAuth();
  const [step, setStep] = useState(0); // 0..3 matching steps
  const [situation, setSituation] = useState<Situation>("injured");
  const [species, setSpecies] = useState<Species>("dog");
  const [urgency, setUrgency] = useState<Urgency>("urgent");
  const [area, setArea] = useState("");
  const [city, setCity] = useState(profile.district || "Dhaka");
  const [coords, setCoords] = useState({ lat: 23.8103, lng: 90.4125 });
  const [hasPinned, setHasPinned] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [compressingPhotos, setCompressingPhotos] = useState(false);
  const [compressionNote, setCompressionNote] = useState<string | null>(null);
  const [mediaWarning, setMediaWarning] = useState<string | null>(null);
  const [contactName, setContactName] = useState(
    profile.displayName !== "Animal Friend" ? profile.displayName : "",
  );
  const [contactPhone, setContactPhone] = useState(profile.phone || "");
  const [mathChallenge, setMathChallenge] = useState({ q: "3 + 4", a: "7" });
  const [userMathAnswer, setUserMathAnswer] = useState("");
  const [submittedReport, setSubmittedReport] = useState<LostFoundReport | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [draftRestored, setDraftRestored] = useState(false);
  const draftLoadedRef = useRef(false);

  // Live active listing state below wizard
  const [feedFilter, setFeedFilter] = useState<"all" | "injured" | "lost" | "found">("all");
  const [extraSightings, setExtraSightings] = useState<Record<string, number>>({});
  const previewUrlsRef = useRef<string[]>([]);

  const steps = [
    { id: 1, title: t.reportUI.stepSituation, icon: AlertTriangle },
    { id: 2, title: t.reportUI.stepLocation, icon: MapPin },
    { id: 3, title: t.reportUI.stepDetails, icon: Camera },
    { id: 4, title: t.reportUI.stepContact, icon: Shield },
  ] as const;

  // Preload Leaflet map chunk silently while the user completes Step 1 so Step 1 -> 2 is instant
  useEffect(() => {
    void import("@/components/report/LocationPicker");
  }, []);

  // Restore saved draft from sessionStorage on mount (protects Android tab reloads)
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw) as Partial<ReportDraft>;
        const hasMeaningfulContent = Boolean(
          (draft.area && draft.area.trim().length > 0) ||
            (draft.title && draft.title.trim().length > 0) ||
            (draft.description && draft.description.trim().length > 0),
        );
        if (hasMeaningfulContent) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          if (typeof draft.step === "number" && draft.step >= 0 && draft.step <= 3) setStep(draft.step);
          if (draft.situation === "lost" || draft.situation === "found" || draft.situation === "injured") {
            setSituation(draft.situation);
          }
          if (draft.species === "dog" || draft.species === "cat" || draft.species === "other") {
            setSpecies(draft.species);
          }
          if (draft.urgency === "critical" || draft.urgency === "urgent" || draft.urgency === "standard") {
            setUrgency(draft.urgency);
          }
          if (typeof draft.area === "string") setArea(draft.area);
          if (typeof draft.city === "string") setCity(draft.city);
          if (
            draft.coords &&
            typeof draft.coords.lat === "number" &&
            typeof draft.coords.lng === "number"
          ) {
            setCoords(draft.coords);
          }
          if (typeof draft.hasPinned === "boolean") setHasPinned(draft.hasPinned);
          if (typeof draft.title === "string") setTitle(draft.title);
          if (typeof draft.description === "string") setDescription(draft.description);
          if (typeof draft.contactName === "string" && draft.contactName) setContactName(draft.contactName);
          if (typeof draft.contactPhone === "string" && draft.contactPhone) setContactPhone(draft.contactPhone);
          setDraftRestored(true);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      draftLoadedRef.current = true;
    }
  }, []);

  // Auto-save active draft to sessionStorage
  useEffect(() => {
    if (!draftLoadedRef.current || submittedReport) return;
    const hasContent = Boolean(area.trim() || title.trim() || description.trim());
    try {
      if (!hasContent) {
        window.sessionStorage.removeItem(DRAFT_KEY);
        return;
      }
      const draft: ReportDraft = {
        step,
        situation,
        species,
        urgency,
        area,
        city,
        coords,
        hasPinned,
        title,
        description,
        contactName,
        contactPhone,
      };
      window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage errors
    }
  }, [
    step,
    situation,
    species,
    urgency,
    area,
    city,
    coords,
    hasPinned,
    title,
    description,
    contactName,
    contactPhone,
    submittedReport,
  ]);

  const clearDraft = () => {
    try {
      window.sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore storage errors
    }
    setStep(0);
    setSituation("injured");
    setSpecies("dog");
    setUrgency("urgent");
    setArea("");
    setCity(profile.district || "Dhaka");
    setCoords({ lat: 23.8103, lng: 90.4125 });
    setHasPinned(false);
    setTitle("");
    setDescription("");
    setUserMathAnswer("");
    setCompressionNote(null);
    setMediaWarning(null);
    photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setPhotos([]);
    setDraftRestored(false);
  };

  useEffect(() => {
    const urls = previewUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const totalBytes = useMemo(
    () => photos.reduce((acc, p) => acc + p.sizeBytes, 0),
    [photos],
  );
  const usedMb = formatMb(totalBytes);
  const mathSolved = userMathAnswer.trim() === mathChallenge.a;

  const canAdvance =
    step === 0
      ? true
      : step === 1
        ? area.trim().length >= 3
        : step === 2
          ? title.trim().length >= 4 && description.trim().length >= 10
          : contactName.trim().length >= 2 && contactPhone.trim().length >= 6 && mathSolved;

  const rollMathChallenge = () => {
    const n1 = Math.floor(Math.random() * 8) + 2;
    const n2 = Math.floor(Math.random() * 7) + 1;
    setMathChallenge({ q: `${n1} + ${n2}`, a: String(n1 + n2) });
    setUserMathAnswer("");
  };

  const handleNextStep = () => {
    if (!canAdvance) return;
    if (step === 2) {
      rollMathChallenge();
    }
    setStep((s) => Math.min(steps.length - 1, s + 1));
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    e.target.value = "";
    setMediaWarning(null);
    setCompressionNote(null);
    setCompressingPhotos(true);

    let runningBytes = photos.reduce((acc, p) => acc + p.sizeBytes, 0);
    const accepted: SelectedPhoto[] = [];
    let rejectedVideo = false;
    let rejectedFormat = false;
    let rejectedSize = false;
    let savedOriginalBytes = 0;
    let savedCompressedBytes = 0;

    try {
      for (const file of files) {
        if (isVideoFile(file)) {
          rejectedVideo = true;
          continue;
        }
        if (!ALLOWED_TYPES.has(file.type)) {
          rejectedFormat = true;
          continue;
        }
        const compressed = await compressReportPhoto(file);
        if (runningBytes + compressed.compressedBytes > MAX_TOTAL_BYTES) {
          rejectedSize = true;
          continue;
        }
        if (compressed.wasCompressed) {
          savedOriginalBytes += compressed.originalBytes;
          savedCompressedBytes += compressed.compressedBytes;
        }
        const previewUrl = URL.createObjectURL(compressed.file);
        previewUrlsRef.current.push(previewUrl);
        runningBytes += compressed.compressedBytes;
        accepted.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          file: compressed.file,
          previewUrl,
          sizeBytes: compressed.compressedBytes,
        });
      }

      if (accepted.length > 0) {
        setPhotos((prev) => [...prev, ...accepted]);
      }

      if (savedOriginalBytes > savedCompressedBytes) {
        setCompressionNote(
          `Optimized ${formatMb(savedOriginalBytes)} MB → ${formatMb(savedCompressedBytes)} MB for fast mobile upload`,
        );
      }

      if (rejectedVideo) {
        setMediaWarning(
          "Videos aren't allowed — please upload JPG, PNG, or WebP photos only (max 5 MB total).",
        );
      } else if (rejectedSize) {
        setMediaWarning(
          "Maximum 5 MB total photo limit reached. Remove a photo or choose a smaller image.",
        );
      } else if (rejectedFormat) {
        setMediaWarning("Only JPG, PNG, and WebP photos are supported (max 5 MB total).");
      }
    } finally {
      setCompressingPhotos(false);
    }
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
    setMediaWarning(null);
    setCompressionNote(null);
  };

  const handleConfirm = async () => {
    setSubmitError(null);
    if (!mathSolved) {
      setSubmitError(`Please solve ${mathChallenge.q} to confirm.`);
      throw new Error("Math verification failed");
    }

    const payload = {
      type: situation,
      species,
      title: title.trim(),
      description: `${urgency === "critical" ? "[CRITICAL] " : ""}${description.trim()}`,
      area: area.trim(),
      city: city.trim() || "Dhaka",
      contactName: contactName.trim(),
      contactPhone: contactPhone.trim(),
    };

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setSubmitError(json?.error || "Could not submit report. Please check your details.");
        throw new Error("Report submission failed");
      }
      const created: LostFoundReport = json.report;
      addSubmittedReport(created);
      addImpact(25, "reporter");
      try {
        window.sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // Ignore storage errors
      }
      setDraftRestored(false);
      setSubmittedReport(created);
      toast.success("Rescue alert posted (+25 pts)", {
        description: "Dial DLS 16358 immediately for life-threatening injuries.",
      });
    } catch (err) {
      setSubmitError((prev) => prev || "Network error while sending report. Please try again.");
      throw err;
    }
  };

  const activeFeed = useMemo(() => {
    const merged = [...localReports, ...LOST_REPORTS];
    return merged.filter((r) => feedFilter === "all" || r.type === feedFilter);
  }, [localReports, feedFilter]);

  return (
    <div className="space-y-14">
      {/* Kuttawaala 4-Step Centered Wizard */}
      <div className="mx-auto w-full max-w-2xl">
        {submittedReport ? (
          <div className="animate-zoom-in glass-tile rounded-[2rem] border-emerald-600/35 p-8 text-center sm:p-10">
            <div className="mx-auto mb-6 inline-flex size-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow-lg shadow-emerald-500/15 sm:size-24 dark:bg-emerald-900/30 dark:text-emerald-400">
              <CheckCircle2 className="size-10 sm:size-12" />
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Report Received
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              Thank you, {contactName}. Your{" "}
              <strong className="capitalize text-foreground">{submittedReport.type}</strong>{" "}
              {submittedReport.species} alert near{" "}
              <strong className="text-foreground">
                {submittedReport.area}, {submittedReport.city}
              </strong>{" "}
              is now visible in the live feed below (+25 impact pts earned). For life-threatening
              injuries, call <strong className="text-foreground">16358</strong> right away.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row sm:flex-wrap">
              <a
                href="tel:16358"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-rose-600 px-6 text-sm font-bold text-white shadow-md transition-colors hover:bg-rose-700"
              >
                <Phone className="size-4" /> Call 16358
              </a>
              <ShareButton
                title={`SOS ${submittedReport.type.toUpperCase()}: ${submittedReport.title}`}
                text={`${submittedReport.area}, ${submittedReport.city} — ${submittedReport.description}. Please help or call 16358.`}
                url="https://pawnir.com/lost-found"
                label="Share SOS Alert"
                className="min-h-12 px-6"
              />
              <Link
                href="/vets"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-border bg-surface px-6 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                24/7 Vets
              </Link>
              <GlassButton
                type="button"
                onClick={() => {
                  setSubmittedReport(null);
                  clearDraft();
                }}
                className="min-h-12 justify-center px-6"
              >
                Submit Another Report
              </GlassButton>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {draftRestored && (
              <div className="animate-slide-down flex items-center justify-between gap-3 rounded-2xl border border-emerald-600/30 bg-emerald-600/10 px-4 py-2.5 text-xs font-medium text-emerald-900 dark:text-emerald-200">
                <span>{t.reportUI.draftRestored}</span>
                <button
                  type="button"
                  onClick={clearDraft}
                  className="font-bold underline hover:opacity-80"
                >
                  {t.reportUI.clearDraft}
                </button>
              </div>
            )}

            {/* Circular Icon Progress Stepper (Kuttawaala signature) */}
            <div className="relative flex items-center justify-between px-2 sm:px-4">
              <div
                aria-hidden="true"
                className="absolute inset-x-6 top-6 h-1 -translate-y-1/2 rounded-full bg-border sm:inset-x-10 sm:top-7"
              />
              <div
                aria-hidden="true"
                className="absolute left-6 top-6 h-1 -translate-y-1/2 rounded-full bg-emerald-600 transition-[width] duration-500 ease-out sm:left-10 sm:top-7"
                style={{
                  width: `calc(${(step / (steps.length - 1)) * 100}% - ${(step / (steps.length - 1)) * 3}rem)`,
                }}
              />

              {steps.map((s, idx) => {
                const Icon = s.icon;
                const isActive = step >= idx;
                const isCurrent = step === idx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={idx > step}
                    onClick={() => idx < step && setStep(idx)}
                    className="relative z-10 flex flex-col items-center gap-1.5 disabled:cursor-default"
                    aria-current={isCurrent ? "step" : undefined}
                  >
                    <span
                      className={`flex size-12 items-center justify-center rounded-full border-4 transition-[background-color,border-color,color,box-shadow] duration-300 sm:size-14 ${
                        isActive
                          ? "border-emerald-600/25 bg-emerald-600 text-white shadow-lg shadow-emerald-600/25"
                          : "border-muted bg-background text-muted-foreground"
                      }`}
                    >
                      <Icon className="size-5 sm:size-6" />
                    </span>
                    <span
                      className={`text-[11px] font-semibold sm:text-xs ${
                        isCurrent ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"
                      }`}
                    >
                      {s.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Liquid Glass Wizard Card — immediately above the fold */}
            <div className="glass-tile rounded-[2rem] p-5 shadow-xl sm:rounded-[2.5rem] sm:p-8 md:p-10">
              {step === 0 && (
                <div key="step-0" className="animate-step-in space-y-6">
                  <div className="text-center">
                    <h2 className="font-display text-2xl font-bold">{t.reportUI.whatsSituation}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {t.reportUI.situationSub}
                    </p>
                  </div>

                  {/* Kuttawaala 3 Big Tactile Situation Cards */}
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                    {SITUATION_CARDS.map((item) => {
                      const Icon = item.icon;
                      const active = situation === item.value;
                      const label =
                        item.value === "lost"
                          ? t.reportUI.lost
                          : item.value === "found"
                            ? t.reportUI.found
                            : t.reportUI.injured;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setSituation(item.value)}
                          className={`flex h-28 flex-col items-center justify-center rounded-3xl border-2 p-2 transition-[border-color,background-color,box-shadow,transform] duration-200 active:scale-[0.96] sm:h-32 sm:p-4 ${
                            active
                              ? item.activeBorder
                              : "border-border bg-background/60 hover:border-foreground/30"
                          }`}
                        >
                          <span
                            className={`mb-2 flex size-10 items-center justify-center rounded-full sm:mb-3 sm:size-12 ${item.iconBg}`}
                          >
                            <Icon className="size-5 sm:size-6" />
                          </span>
                          <span
                            className={`text-sm font-bold sm:text-base ${
                              active ? "text-foreground" : "text-muted-foreground"
                            }`}
                          >
                            {label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Unified Animal Selector */}
                  <div className="space-y-2">
                    <p className="text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {t.reportUI.whichAnimal}
                    </p>
                    <div className="grid grid-cols-3 gap-2 sm:gap-3">
                      {(["dog", "cat", "other"] as const).map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => setSpecies(sp)}
                          className={`flex min-h-12 items-center justify-center gap-1.5 rounded-2xl border text-xs font-bold transition-colors sm:text-sm ${
                            species === sp
                              ? "border-emerald-600 bg-emerald-600/12 text-emerald-800 dark:text-emerald-300"
                              : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {sp === "dog" ? (
                            <Dog className="size-4" />
                          ) : sp === "cat" ? (
                            <Cat className="size-4" />
                          ) : (
                            <PawPrint className="size-4" />
                          )}
                          {sp === "dog"
                            ? t.reportUI.dog
                            : sp === "cat"
                              ? t.reportUI.cat
                              : t.reportUI.other}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Urgency Pills */}
                  <div className="space-y-2">
                    <p className="text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {t.reportUI.urgency}
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {(["critical", "urgent", "standard"] as const).map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => setUrgency(u)}
                          className={`min-h-10 rounded-full border text-xs font-semibold transition-colors ${
                            urgency === u
                              ? u === "critical"
                                ? "border-rose-600 bg-rose-600 text-white"
                                : "border-foreground bg-foreground text-background"
                              : "border-border bg-background/70 text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {u === "critical"
                            ? t.reportUI.critical
                            : u === "urgent"
                              ? t.reportUI.urgent
                              : t.reportUI.standard}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div key="step-1" className="animate-step-in space-y-5">
                  <div className="text-center">
                    <h2 className="font-display text-2xl font-bold">{t.reportUI.whereIsIt}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {t.reportUI.whereSub}
                    </p>
                  </div>

                  <LocationPicker
                    lat={coords.lat}
                    lng={coords.lng}
                    pinned={hasPinned}
                    onSelect={(lat, lng) => {
                      setCoords({ lat, lng });
                      setHasPinned(true);
                    }}
                  />

                  <div className="space-y-3">
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-emerald-600 dark:text-emerald-400" />
                      <input
                        aria-label="Specific landmarks or location details"
                        autoComplete="off"
                        enterKeyHint="next"
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        placeholder="Specific details (e.g. Beside the tea stall, Dhanmondi 10A…)"
                        className="min-h-13 w-full rounded-2xl border border-border bg-background/85 pl-12 pr-4 text-base font-medium outline-none transition-[border-color,box-shadow] focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/15 sm:text-sm"
                      />
                    </div>
                    <input
                      aria-label="District or city"
                      autoComplete="address-level2"
                      enterKeyHint="next"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="District (e.g. Dhaka, Chattogram, Sylhet)"
                      className="min-h-12 w-full rounded-2xl border border-border bg-background/85 px-4 text-base font-medium outline-none transition-[border-color,box-shadow] focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/15 sm:text-sm"
                    />
                    <p className="text-center text-[11px] text-muted-foreground">
                      Coordinates: {coords.lat}, {coords.lng}
                    </p>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div key="step-2" className="animate-step-in space-y-5">
                  <div className="text-center">
                    <h2 className="font-display text-2xl font-bold">{t.reportUI.addDetails}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {t.reportUI.detailsSub}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <input
                      aria-label="Short headline for the report"
                      autoComplete="off"
                      enterKeyHint="next"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Short headline (e.g. Injured puppy near Lake Road)"
                      className="min-h-12 w-full rounded-2xl border border-border bg-background/85 px-4 text-base font-medium outline-none transition-[border-color,box-shadow] focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/15 sm:text-sm"
                    />

                    <textarea
                      aria-label="Describe the animal's condition"
                      rows={4}
                      inputMode="text"
                      enterKeyHint="done"
                      autoComplete="off"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe the animal (color, size, collar, injury, behavior — min 10 characters)…"
                      className="w-full resize-none rounded-2xl border border-border bg-background/85 p-4 text-base font-medium leading-relaxed outline-none transition-[border-color,box-shadow] focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/15 sm:text-sm"
                    />

                    {/* Kuttawaala Large Dashed Upload Dropzone — strictly 5 MB total, JPG/PNG/WebP photos only, NO videos */}
                    <div className="space-y-3">
                      <label className="group relative block cursor-pointer overflow-hidden rounded-3xl border-2 border-dashed border-border bg-muted/40 p-6 text-center transition-colors hover:border-emerald-600/60 hover:bg-emerald-600/5 sm:p-8">
                        <input
                          type="file"
                          aria-label="Upload photos of the animal (max 5 MB total, no videos)"
                          accept="image/jpeg,image/png,image/webp"
                          multiple
                          onChange={handlePhotoSelect}
                          className="sr-only"
                        />
                        <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-emerald-600/12 text-emerald-700 transition-transform duration-200 group-hover:scale-110 sm:size-16 dark:text-emerald-400">
                          {compressingPhotos ? (
                            <Loader2 className="size-7 animate-spin sm:size-8" />
                          ) : (
                            <Camera className="size-7 sm:size-8" />
                          )}
                        </div>
                        <h3 className="font-display text-base font-bold sm:text-lg">
                          {compressingPhotos ? t.reportUI.optimizing : t.reportUI.uploadPhotos}
                        </h3>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                          Tap to select from gallery{" "}
                          <span className="font-semibold text-foreground">(Max 5 MB total)</span>
                        </p>
                        <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                          <Info className="size-3 shrink-0" />
                          Photos only (JPG, PNG, WebP) · No videos allowed · {usedMb} / 5.00 MB used
                        </p>
                      </label>

                      {compressionNote && (
                        <p
                          role="status"
                          className="animate-slide-down rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-800 dark:text-emerald-300"
                        >
                          {compressionNote}
                        </p>
                      )}

                      {mediaWarning && (
                        <p
                          role="status"
                          className="animate-slide-down rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-900 dark:text-amber-300"
                        >
                          {mediaWarning}
                        </p>
                      )}

                      {photos.length > 0 && (
                        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                          {photos.map((photo) => (
                            <div
                              key={photo.id}
                              className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-muted"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={photo.previewUrl}
                                alt="Attached animal photo preview"
                                className="size-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => removePhoto(photo.id)}
                                aria-label="Remove photo"
                                className="absolute right-1.5 top-1.5 inline-flex size-7 items-center justify-center rounded-full bg-black/70 text-white transition-colors hover:bg-black"
                              >
                                <X className="size-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div key="step-3" className="animate-step-in space-y-5">
                  <div className="text-center">
                    <h2 className="font-display text-2xl font-bold">{t.reportUI.finalStep}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{t.reportUI.finalSub}</p>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-600/25 bg-emerald-600/8 p-3.5 text-xs text-muted-foreground">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <p>
                      Your phone number is strictly private for rescuer coordination and never
                      displayed in the public listing.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <input
                      aria-label="Your name"
                      autoComplete="name"
                      enterKeyHint="next"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Your full name"
                      className="min-h-12 w-full rounded-2xl border border-border bg-background/85 px-4 text-base font-semibold outline-none transition-[border-color,box-shadow] focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/15 sm:text-sm"
                    />
                    <div className="relative">
                      <Shield className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-emerald-600 dark:text-emerald-400" />
                      <input
                        aria-label="Your mobile number"
                        type="tel"
                        inputMode="tel"
                        enterKeyHint="done"
                        autoComplete="tel"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="Mobile Number (e.g. 01XXXXXXXXX)"
                        className="min-h-14 w-full rounded-2xl border border-border bg-background/85 pl-12 pr-4 text-base font-bold outline-none transition-[border-color,box-shadow] focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/15 sm:text-sm"
                      />
                    </div>
                  </div>

                  {/* Kuttawaala Simple Math Verification */}
                  <div className="rounded-2xl border border-border bg-muted/50 p-4 text-center sm:p-5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Quick Security Check
                    </p>
                    <p className="mt-2 font-display text-lg font-bold">
                      What is {mathChallenge.q}?
                    </p>
                    <input
                      type="number"
                      inputMode="numeric"
                      enterKeyHint="done"
                      autoComplete="off"
                      aria-label={`Solve ${mathChallenge.q}`}
                      value={userMathAnswer}
                      onChange={(e) => setUserMathAnswer(e.target.value)}
                      placeholder="?"
                      className={`mt-2 min-h-12 w-28 rounded-xl border bg-background text-center text-base font-bold outline-none transition-[border-color,box-shadow] sm:text-sm ${
                        mathSolved
                          ? "border-emerald-600 ring-2 ring-emerald-600/20"
                          : "border-border focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20"
                      }`}
                    />
                  </div>

                  {submitError && (
                    <p
                      role="alert"
                      className="animate-slide-down rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-center text-xs font-medium text-rose-700 dark:text-rose-300"
                    >
                      {submitError}
                    </p>
                  )}

                  {canAdvance ? (
                    <div className="pt-1">
                      <GlassSlideToConfirm
                        pendingLabel="Sending alert…"
                        successLabel="Alert posted"
                        onConfirm={handleConfirm}
                      >
                        Slide to send SOS alert
                      </GlassSlideToConfirm>
                    </div>
                  ) : (
                    <p className="text-center text-xs font-medium text-amber-800 dark:text-amber-300">
                      Enter your name, mobile number, and solve {mathChallenge.q} to unlock submission.
                    </p>
                  )}
                </div>
              )}

              {/* Navigation Footer (Kuttawaala Back / Next buttons) */}
              <div className="mt-7 flex gap-3 pt-2">
                {step > 0 && (
                  <GlassButton
                    type="button"
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    className="min-h-13 flex-1 justify-center text-sm font-bold sm:text-base"
                  >
                    {t.reportUI.back}
                  </GlassButton>
                )}

                {step < steps.length - 1 && (
                  <GlassButton
                    type="button"
                    material="tinted"
                    disabled={!canAdvance}
                    onClick={handleNextStep}
                    className="min-h-13 flex-1 justify-center bg-emerald-700 text-sm font-bold text-white shadow-lg shadow-emerald-700/20 hover:bg-emerald-800 disabled:opacity-50 sm:text-base dark:bg-emerald-600"
                  >
                    {t.reportUI.nextStep} <ChevronRight className="size-5" />
                  </GlassButton>
                )}
              </div>
            </div>

            {/* Community Facebook Rescue Groups — positioned cleanly below the 4-step wizard */}
            <div className="overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#1877F2] to-blue-600 p-1 shadow-lg shadow-blue-500/20">
              <div className="flex flex-col items-center justify-between gap-4 rounded-[1.75rem] border border-white/20 bg-white/10 p-4 backdrop-blur-md sm:flex-row sm:p-5">
                <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white text-[#1877F2] shadow-inner">
                    <Users className="size-6" />
                  </div>
                  <div className="text-white">
                    <h2 className="flex items-center justify-center gap-2 text-base font-bold sm:justify-start sm:text-lg">
                      Join 17K+ Dog &amp; 450K+ Cat Rescuers
                      <span className="relative flex size-2.5">
                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-75" />
                        <span className="relative inline-flex size-2.5 rounded-full bg-white" />
                      </span>
                    </h2>
                    <p className="text-xs font-medium text-blue-50">
                      Post directly in our Facebook rescue groups for immediate local help.
                    </p>
                  </div>
                </div>
                <div className="flex w-full gap-2 sm:w-auto sm:shrink-0">
                  <a
                    href="https://www.facebook.com/groups/721498465956239/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 flex-1 items-center justify-center gap-1 rounded-xl bg-white px-3.5 text-xs font-bold text-[#1877F2] shadow-sm transition-colors hover:bg-blue-50 sm:flex-none"
                  >
                    {t.fostersUI.dogs} <ExternalLink className="size-3" />
                  </a>
                  <a
                    href="https://www.facebook.com/groups/catwaala"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 flex-1 items-center justify-center gap-1 rounded-xl border border-white/70 bg-white/22 px-3.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-white/30 sm:flex-none"
                  >
                    {t.fostersUI.cats} <ExternalLink className="size-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Live Animals in Need Listing — 2-column mobile grid */}
      <section className="cv-auto space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-600 dark:text-rose-400">
              {t.reportUI.liveFeed}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {t.reportUI.animalsInNeed}
            </h2>
          </div>
          <Link
            href="/lost-found"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            {t.reportUI.fullBoard} <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["all", "injured", "lost", "found"] as const).map((filterKey) => (
            <button
              key={filterKey}
              type="button"
              onClick={() => setFeedFilter(filterKey)}
              className={`min-h-9 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                feedFilter === filterKey
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {filterKey === "all"
                ? `${t.reportUI.all} (${localReports.length + LOST_REPORTS.length})`
                : filterKey === "injured"
                  ? t.reportUI.injured
                  : filterKey === "lost"
                    ? t.reportUI.lost
                    : t.reportUI.found}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
          {activeFeed.slice(0, 6).map((report) => {
            const count = report.sightingsCount + (extraSightings[report.id] ?? 0);
            const pillClass =
              report.status === "reunited"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
                : report.type === "injured"
                  ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
                  : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300";

            const typeLabel =
              report.status === "reunited"
                ? t.reportUI.reunited
                : report.type === "injured"
                  ? t.reportUI.injured
                  : report.type === "lost"
                    ? t.reportUI.lost
                    : t.reportUI.found;

            const speciesLabel =
              report.species === "dog"
                ? t.reportUI.dog
                : report.species === "cat"
                  ? t.reportUI.cat
                  : t.reportUI.other;

            return (
              <article
                key={report.id}
                className="glass-tile gpu-card flex h-full min-w-0 flex-col justify-between rounded-[24px] p-3 sm:rounded-[28px] sm:p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${pillClass}`}
                      >
                        {typeLabel}
                      </span>
                      <span className="text-[10px] font-medium text-muted-foreground">
                        {speciesLabel}
                      </span>
                    </div>
                    <ShareButton
                      compact
                      title={`${report.type.toUpperCase()}: ${report.title}`}
                      text={`${report.area}, ${report.city} — ${report.description}`}
                      url="https://pawnir.com/lost-found"
                      ariaLabel={`Share alert: ${report.title}`}
                    />
                  </div>
                  <h3 className="mt-2.5 line-clamp-2 font-display text-sm font-bold leading-snug sm:text-base">
                    {report.title}
                  </h3>
                  <p className="mt-1 flex items-start gap-1 text-[11px] text-muted-foreground sm:text-xs">
                    <MapPin className="mt-0.5 size-3 shrink-0" />
                    <span className="line-clamp-1">
                      {report.area}, {report.city}
                    </span>
                  </p>
                  <p className="mt-1.5 hidden line-clamp-2 text-xs text-muted-foreground sm:block">
                    {report.description}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-[11px]">
                  <span className="text-muted-foreground">
                    {count} {t.reportUI.sightings}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setExtraSightings((prev) => ({
                        ...prev,
                        [report.id]: (prev[report.id] ?? 0) + 1,
                      }));
                      toast.success("Sighting logged");
                    }}
                    className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    {t.reportUI.addSighting}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
