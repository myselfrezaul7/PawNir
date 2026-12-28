"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, Cat, CheckCircle2, Dog, MapPin, Phone } from "lucide-react";
import { GlassButton, GlassSlideToConfirm } from "@/components/liquid-glass";
import { toast } from "@/components/liquid-glass/glass-toast";

const LocationPicker = dynamic(
  () => import("@/components/report/LocationPicker").then((m) => m.LocationPicker),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-56 w-full items-center justify-center rounded-2xl border border-border bg-muted text-xs text-muted-foreground">
        Loading map picker…
      </div>
    ),
  },
);

type Situation = "lost" | "found" | "injured";
type Species = "dog" | "cat" | "other";

const STEPS = ["Situation", "Location", "Details", "Confirm"] as const;

export function ReportWizardClient() {
  const [step, setStep] = useState(0);
  const [situation, setSituation] = useState<Situation>("injured");
  const [species, setSpecies] = useState<Species>("dog");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("Dhaka");
  const [coords, setCoords] = useState({ lat: 23.7465, lng: 90.376 });
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const canAdvance =
    step === 0
      ? true
      : step === 1
        ? area.trim().length >= 2
        : step === 2
          ? title.trim().length >= 4 && description.trim().length >= 10
          : contactName.trim().length >= 2 && contactPhone.trim().length >= 6;

  const handleConfirm = async () => {
    await new Promise((resolve) => setTimeout(resolve, 450));
    setSubmitted(true);
    toast.success("Emergency report logged", {
      description: "Call DLS 16358 immediately for critical injuries.",
    });
  };

  if (submitted) {
    return (
      <div className="max-w-2xl rounded-3xl border border-emerald-600/30 bg-emerald-600/10 p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-emerald-700 dark:text-emerald-400" />
          <div>
            <h2 className="font-display text-2xl font-bold">Report Ready to Share</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Thank you, {contactName}. Your <strong className="text-foreground">{situation}</strong>{" "}
              {species} alert near <strong className="text-foreground">{area}, {city}</strong> has
              been recorded. For life-threatening emergencies, dial <strong className="text-foreground">16358</strong> right away.
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <GlassButton
            material="tinted"
            className="min-h-11 justify-center bg-rose-600 text-white hover:bg-rose-700"
            asChild
          >
            <a href="tel:16358">
              <Phone className="size-4" /> Call DLS 16358
            </a>
          </GlassButton>
          <GlassButton asChild className="min-h-11 justify-center">
            <Link href="/lost-found">View Live Feed</Link>
          </GlassButton>
          <GlassButton asChild className="min-h-11 justify-center">
            <Link href="/vets">Find Nearest 24/7 Vet</Link>
          </GlassButton>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Progress Steps */}
      <ol aria-label="Report steps" className="grid grid-cols-4 gap-2">
        {STEPS.map((label, idx) => (
          <li
            key={label}
            className={`rounded-xl border px-2 py-2 text-center text-[11px] font-semibold transition-colors sm:text-xs ${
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

      <div className="rounded-3xl border border-border/80 bg-surface p-5 sm:p-8">
        {step === 0 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold">What happened?</h2>
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {(["injured", "lost", "found"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSituation(s)}
                    className={`flex min-h-12 flex-col items-center justify-center rounded-2xl border text-xs font-semibold capitalize transition-colors ${
                      situation === s
                        ? "border-rose-600 bg-rose-600/12 text-rose-700 dark:text-rose-300"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <AlertTriangle className="mb-1 size-4" />
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-display text-xl font-bold">Which animal?</h2>
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {(["dog", "cat", "other"] as const).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setSpecies(sp)}
                    className={`flex min-h-12 flex-col items-center justify-center rounded-2xl border text-xs font-semibold capitalize transition-colors ${
                      species === sp
                        ? "border-emerald-600 bg-emerald-600/12 text-emerald-800 dark:text-emerald-300"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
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
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold">Where is the animal?</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Area / road (e.g. Dhanmondi 10A)"
                className="min-h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none focus:border-emerald-600"
              />
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="District (e.g. Dhaka)"
                className="min-h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none focus:border-emerald-600"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Tap the map to pin an approximate spot ({coords.lat}, {coords.lng}):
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
            <h2 className="font-display text-xl font-bold">Describe the situation</h2>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Short headline (e.g. Injured puppy near Lake Road)"
              className="min-h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none focus:border-emerald-600"
            />
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Color, collar, injury details, or urgency (min 10 characters)…"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
            />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold">Your contact &amp; confirm</h2>
            <p className="text-xs text-muted-foreground">
              Your phone number is only used for rescuer coordination and never displayed publicly.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Your name"
                className="min-h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none focus:border-emerald-600"
              />
              <input
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="Phone (e.g. 01XXXXXXXXX)"
                className="min-h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none focus:border-emerald-600"
              />
            </div>
            {canAdvance ? (
              <div className="pt-2">
                <GlassSlideToConfirm
                  pendingLabel="Sending alert…"
                  successLabel="Alert ready"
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
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
          >
            <ArrowLeft className="size-4" /> Back
          </button>

          {step < 3 && (
            <GlassButton
              material="tinted"
              disabled={!canAdvance}
              onClick={() => setStep((s) => Math.min(3, s + 1))}
              className="min-h-11 bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600"
            >
              Next <ArrowRight className="size-4" />
            </GlassButton>
          )}
        </div>
      </div>
    </div>
  );
}
