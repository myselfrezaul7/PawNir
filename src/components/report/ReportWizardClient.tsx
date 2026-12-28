"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Cat,
  CheckCircle2,
  Dog,
  Info,
  LocateFixed,
  MapPin,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";
import { GlassBadge, GlassButton, GlassSlideToConfirm } from "@/components/liquid-glass";
import { toast } from "@/components/liquid-glass/glass-toast";
import { useAuth } from "@/contexts/AuthContext";
import { LOST_REPORTS, type LostFoundReport } from "@/data/lost-reports";

const LocationPicker = dynamic(
  () => import("@/components/report/LocationPicker").then((m) => m.LocationPicker),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-52 w-full items-center justify-center rounded-2xl border border-border bg-muted text-xs text-muted-foreground">
        Loading map picker…
      </div>
    ),
  },
);

type Situation = "injured" | "lost" | "found";
type Species = "dog" | "cat" | "other";
type Urgency = "critical" | "urgent" | "standard";

interface SelectedPhoto {
  id: string;
  file: File;
  previewUrl: string;
  sizeBytes: number;
}

const MAX_TOTAL_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const STEPS = ["Situation", "Location", "Details", "Confirm"] as const;

export function ReportWizardClient() {
  const { profile, localReports, addImpact, addSubmittedReport } = useAuth();
  const [step, setStep] = useState(0);
  const [situation, setSituation] = useState<Situation>("injured");
  const [species, setSpecies] = useState<Species>("dog");
  const [urgency, setUrgency] = useState<Urgency>("urgent");
  const [area, setArea] = useState("");
  const [city, setCity] = useState(profile.district || "Dhaka");
  const [coords, setCoords] = useState({ lat: 23.7465, lng: 90.376 });
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [mediaWarning, setMediaWarning] = useState<string | null>(null);
  const [contactName, setContactName] = useState(
    profile.displayName !== "Animal Friend" ? profile.displayName : "",
  );
  const [contactPhone, setContactPhone] = useState(profile.phone || "");
  const [submittedReport, setSubmittedReport] = useState<LostFoundReport | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Live active listing state below wizard
  const [feedFilter, setFeedFilter] = useState<"all" | "injured" | "lost" | "found">("all");
  const [extraSightings, setExtraSightings] = useState<Record<string, number>>({});
  const previewUrlsRef = useRef<string[]>([]);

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
  const usedMb = (totalBytes / (1024 * 1024)).toFixed(2);

  const canAdvance =
    step === 0
      ? true
      : step === 1
        ? area.trim().length >= 2
        : step === 2
          ? title.trim().length >= 4 && description.trim().length >= 10
          : contactName.trim().length >= 2 && contactPhone.trim().length >= 6;

  const handleUseGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatus("GPS is unavailable on this browser.");
      return;
    }
    setGpsStatus("Locating…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
        setGpsStatus("GPS pin updated.");
      },
      () => {
        setGpsStatus("Location permission denied — tap the map instead.");
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setMediaWarning(null);
    let runningBytes = photos.reduce((acc, p) => acc + p.sizeBytes, 0);
    const accepted: SelectedPhoto[] = [];
    let rejectedVideo = false;
    let rejectedFormat = false;
    let rejectedSize = false;

    for (const file of Array.from(fileList)) {
      if (file.type.startsWith("video/") || /\.(mp4|mov|webm|avi|mkv)$/i.test(file.name)) {
        rejectedVideo = true;
        continue;
      }
      if (!ALLOWED_TYPES.has(file.type)) {
        rejectedFormat = true;
        continue;
      }
      if (runningBytes + file.size > MAX_TOTAL_BYTES) {
        rejectedSize = true;
        continue;
      }
      const previewUrl = URL.createObjectURL(file);
      previewUrlsRef.current.push(previewUrl);
      runningBytes += file.size;
      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        file,
        previewUrl,
        sizeBytes: file.size,
      });
    }

    if (accepted.length > 0) {
      setPhotos((prev) => [...prev, ...accepted]);
    }

    if (rejectedVideo) {
      setMediaWarning("Videos aren't allowed — please upload JPG, PNG, or WebP photos only (max 5 MB total).");
    } else if (rejectedSize) {
      setMediaWarning("Maximum 5 MB total photo limit reached. Remove a photo or choose a smaller image.");
    } else if (rejectedFormat) {
      setMediaWarning("Only JPG, PNG, and WebP photos are supported (max 5 MB total).");
    }

    // Reset input so selecting the same file again re-triggers onChange
    e.target.value = "";
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
    setMediaWarning(null);
  };

  const handleConfirm = async () => {
    setSubmitError(null);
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
      setSubmittedReport(created);
      toast.success("Rescue alert posted (+25 pts)", {
        description: "Dial DLS 16358 immediately for life-threatening injuries.",
      });
    } catch (err) {
      if (!submitError) {
        setSubmitError("Network error while sending report. Please try again.");
      }
      throw err;
    }
  };

  const activeFeed = useMemo(() => {
    const merged = [...localReports, ...LOST_REPORTS];
    return merged.filter((r) => feedFilter === "all" || r.type === feedFilter);
  }, [localReports, feedFilter]);

  return (
    <div className="space-y-12">
      {/* 4-Step SOS Wizard */}
      {submittedReport ? (
        <div className="glass-tile max-w-2xl rounded-3xl border-emerald-600/35 bg-emerald-600/10 p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <h2 className="font-display text-2xl font-bold">Rescue Alert Live</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Thank you, {contactName}. Your{" "}
                <strong className="capitalize text-foreground">{submittedReport.type}</strong>{" "}
                {submittedReport.species} alert near{" "}
                <strong className="text-foreground">
                  {submittedReport.area}, {submittedReport.city}
                </strong>{" "}
                is now visible in the live feed below (+25 impact pts earned). For life-threatening emergencies, call{" "}
                <strong className="text-foreground">16358</strong> right away.
              </p>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
            <a
              href="tel:16358"
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-rose-600 px-5 text-sm font-semibold text-white hover:bg-rose-700"
            >
              <Phone className="size-4" /> Call 16358
            </a>
            <Link
              href="/vets"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-surface px-5 text-sm font-semibold text-foreground hover:bg-muted"
            >
              24/7 Vets
            </Link>
            <button
              type="button"
              onClick={() => {
                setSubmittedReport(null);
                setStep(0);
                setTitle("");
                setDescription("");
                photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
                setPhotos([]);
              }}
              className="col-span-2 inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-background/80 px-5 text-sm font-semibold text-foreground hover:bg-muted sm:col-span-1"
            >
              Report another animal
            </button>
          </div>
        </div>
      ) : (
        <div className="max-w-2xl space-y-5">
          {/* Progress Steps */}
          <ol aria-label="Report steps" className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {STEPS.map((label, idx) => (
              <li
                key={label}
                className={`rounded-xl border px-1.5 py-2 text-center text-[11px] font-semibold transition-colors sm:px-2 sm:text-xs ${
                  idx === step
                    ? "border-emerald-600 bg-emerald-600/12 text-emerald-800 dark:text-emerald-300"
                    : idx < step
                      ? "border-border bg-surface text-foreground"
                      : "border-border/60 bg-background text-muted-foreground"
                }`}
              >
                {idx + 1}. {label}
              </li>
            ))}
          </ol>

          <div className="glass-tile rounded-3xl p-4 sm:p-7">
            {step === 0 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-lg font-bold sm:text-xl">What happened?</h2>
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-2.5">
                    {(["injured", "lost", "found"] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSituation(s)}
                        className={`flex min-h-14 flex-col items-center justify-center rounded-2xl border text-xs font-semibold capitalize transition-colors ${
                          situation === s
                            ? "border-rose-600 bg-rose-600/12 text-rose-700 dark:text-rose-300"
                            : "border-border bg-background/70 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <AlertTriangle className="mb-1 size-4" />
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="font-display text-lg font-bold sm:text-xl">Which animal?</h2>
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-2.5">
                    {(["dog", "cat", "other"] as const).map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => setSpecies(sp)}
                        className={`flex min-h-14 flex-col items-center justify-center rounded-2xl border text-xs font-semibold capitalize transition-colors ${
                          species === sp
                            ? "border-emerald-600 bg-emerald-600/12 text-emerald-800 dark:text-emerald-300"
                            : "border-border bg-background/70 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {sp === "dog" ? (
                          <Dog className="mb-1 size-4" />
                        ) : sp === "cat" ? (
                          <Cat className="mb-1 size-4" />
                        ) : (
                          <MapPin className="mb-1 size-4" />
                        )}
                        {sp}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="font-display text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    Urgency
                  </h2>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(["critical", "urgent", "standard"] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setUrgency(u)}
                        className={`min-h-10 rounded-full border text-xs font-semibold capitalize transition-colors ${
                          urgency === u
                            ? u === "critical"
                              ? "border-rose-600 bg-rose-600 text-white"
                              : "border-foreground bg-foreground text-background"
                            : "border-border bg-background/70 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold">Where is the animal?</h2>
                  <button
                    type="button"
                    onClick={handleUseGps}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-emerald-600/35 bg-emerald-600/10 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-600/15 dark:text-emerald-300"
                  >
                    <LocateFixed className="size-3.5" /> Use GPS
                  </button>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="Area / road (e.g. Dhanmondi 10A)"
                    className="min-h-11 w-full rounded-xl border border-border bg-background/85 px-3.5 text-sm outline-none focus:border-emerald-600"
                  />
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="District (e.g. Dhaka)"
                    className="min-h-11 w-full rounded-xl border border-border bg-background/85 px-3.5 text-sm outline-none focus:border-emerald-600"
                  />
                </div>

                <p className="text-xs text-muted-foreground">
                  {gpsStatus ? `${gpsStatus} ` : ""}Tap the map to pin ({coords.lat}, {coords.lng}):
                </p>
                <LocationPicker
                  lat={coords.lat}
                  lng={coords.lng}
                  onSelect={(lat, lng) => setCoords({ lat, lng })}
                />
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold">Describe &amp; attach photos</h2>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Short headline (e.g. Injured puppy near Lake Road)"
                  className="min-h-11 w-full rounded-xl border border-border bg-background/85 px-3.5 text-sm outline-none focus:border-emerald-600"
                />
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Color, collar, injury details, or landmarks (min 10 characters)…"
                  className="w-full rounded-xl border border-border bg-background/85 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />

                {/* Photo-only uploader (max 5 MB total, NO videos) */}
                <div className="space-y-2 rounded-2xl border border-dashed border-border bg-background/50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-border bg-surface px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted">
                      <Camera className="size-3.5 text-emerald-600" />
                      Add photos
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={handlePhotoSelect}
                        className="sr-only"
                      />
                    </label>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {usedMb} / 5.00 MB used
                    </span>
                  </div>

                  <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Info className="size-3 shrink-0" />
                    Photos only (JPG, PNG, WebP) · Max 5 MB total · No videos allowed.
                  </p>

                  {mediaWarning && (
                    <p
                      role="status"
                      className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-800 dark:text-amber-300"
                    >
                      {mediaWarning}
                    </p>
                  )}

                  {photos.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 pt-1 sm:grid-cols-4">
                      {photos.map((photo) => (
                        <div
                          key={photo.id}
                          className="relative aspect-square overflow-hidden rounded-xl border border-border bg-muted"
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
                            className="absolute right-1 top-1 inline-flex size-6 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black/80"
                          >
                            <X className="size-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold">Your contact &amp; confirm</h2>
                <div className="flex items-start gap-2 rounded-xl border border-emerald-600/25 bg-emerald-600/8 p-3 text-xs text-muted-foreground">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                  <p>
                    Your phone number is strictly private for rescuer coordination and never displayed in the public listing.
                  </p>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Your name"
                    className="min-h-11 w-full rounded-xl border border-border bg-background/85 px-3.5 text-sm outline-none focus:border-emerald-600"
                  />
                  <input
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="Phone (e.g. 01XXXXXXXXX)"
                    className="min-h-11 w-full rounded-xl border border-border bg-background/85 px-3.5 text-sm outline-none focus:border-emerald-600"
                  />
                </div>
                {submitError && (
                  <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {submitError}
                  </p>
                )}
                {canAdvance ? (
                  <div className="pt-2">
                    <GlassSlideToConfirm
                      pendingLabel="Sending alert…"
                      successLabel="Alert posted"
                      onConfirm={handleConfirm}
                    >
                      Slide to send SOS alert
                    </GlassSlideToConfirm>
                  </div>
                ) : (
                  <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
                    Enter your name and phone number to unlock submission.
                  </p>
                )}
              </div>
            )}

            {/* Navigation Footer */}
            <div className="mt-6 flex items-center justify-between gap-3 border-t border-border/60 pt-4">
              <GlassButton
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="min-h-11 px-4"
              >
                <ArrowLeft className="size-4" /> Back
              </GlassButton>
              {step < STEPS.length - 1 && (
                <GlassButton
                  type="button"
                  material="tinted"
                  disabled={!canAdvance}
                  onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                  className="min-h-11 bg-emerald-700 px-5 text-white hover:bg-emerald-800"
                >
                  Next <ArrowRight className="size-4" />
                </GlassButton>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Live Animals in Need Listing — 2-column mobile grid */}
      <section className="cv-auto space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-600 dark:text-rose-400">
              Live Community Feed
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Animals in need right now
            </h2>
          </div>
          <Link
            href="/lost-found"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            Full Lost &amp; Found board <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["all", "injured", "lost", "found"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFeedFilter(t)}
              className={`min-h-9 rounded-full px-3.5 text-xs font-semibold capitalize transition-colors ${
                feedFilter === t
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {t === "all" ? `All (${localReports.length + LOST_REPORTS.length})` : t}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
          {activeFeed.slice(0, 6).map((report) => {
            const count = report.sightingsCount + (extraSightings[report.id] ?? 0);
            const dot =
              report.status === "reunited"
                ? "#10b981"
                : report.type === "injured"
                  ? "#e11d48"
                  : "#d97706";

            return (
              <article
                key={report.id}
                className="glass-tile gpu-card flex h-full min-w-0 flex-col justify-between rounded-2xl p-3 sm:rounded-3xl sm:p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <GlassBadge dotColor={dot} className="text-[10px] capitalize">
                      {report.status === "reunited" ? "Reunited" : report.type}
                    </GlassBadge>
                    <span className="text-[10px] font-medium capitalize text-muted-foreground">
                      {report.species}
                    </span>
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
                  <span className="text-muted-foreground">{count} sightings</span>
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
                    +1 Sighting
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
