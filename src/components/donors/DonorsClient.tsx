"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  CheckCircle2,
  HeartPulse,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Weight,
} from "lucide-react";
import {
  GlassButton,
  GlassSlideToConfirm,
  GlassTabs,
} from "@/components/liquid-glass";
import {
  GlassDialog,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import {
  BLOOD_DONORS,
  getCompatibleDonorTypes,
  type BloodDonorPublic,
} from "@/data/donors";

const STORAGE_KEY = "pawnir_local_donors_v1";

const DOG_TYPES = ["DEA 1.1- (Universal)", "DEA 1.1+"];
const CAT_TYPES = ["Type A", "Type B", "Type AB"];

function loadLocalDonors(): BloodDonorPublic[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function subscribeToSearch(onStoreChange: () => void) {
  window.addEventListener("popstate", onStoreChange);
  return () => window.removeEventListener("popstate", onStoreChange);
}

function getSearchSnapshot() {
  return window.location.search;
}

function getServerSearchSnapshot() {
  return "";
}

function detectInitialSpecies(q: string): "dog" | "cat" {
  const lower = q.trim().toLowerCase();
  if (!lower) return "dog";
  if (lower.includes("type a") || lower.includes("type b") || lower.includes("type ab") || lower === "cat") {
    return "cat";
  }
  const catMatch = BLOOD_DONORS.some(
    (d) =>
      d.species === "cat" &&
      `${d.petName} ${d.bloodType} ${d.area}`.toLowerCase().includes(lower),
  );
  const dogMatch = BLOOD_DONORS.some(
    (d) =>
      d.species === "dog" &&
      `${d.petName} ${d.bloodType} ${d.area}`.toLowerCase().includes(lower),
  );
  return catMatch && !dogMatch ? "cat" : "dog";
}

export function DonorsClient() {
  const search = useSyncExternalStore(
    subscribeToSearch,
    getSearchSnapshot,
    getServerSearchSnapshot,
  );
  const params = new URLSearchParams(search);
  const initialQuery = (params.get("q") ?? "").slice(0, 100);
  return <DonorsClientInner key={search} initialQuery={initialQuery} />;
}

function DonorsClientInner({ initialQuery }: { initialQuery: string }) {
  const initialSpecies = detectInitialSpecies(initialQuery);
  const [species, setSpecies] = useState<"dog" | "cat">(initialSpecies);
  const [recipientType, setRecipientType] = useState<string>(
    initialSpecies === "cat" ? CAT_TYPES[0] : DOG_TYPES[0],
  );
  const [query, setQuery] = useState(initialQuery);
  const [localDonors, setLocalDonors] = useState<BloodDonorPublic[]>(() => loadLocalDonors());
  const [selectedDonor, setSelectedDonor] = useState<BloodDonorPublic | null>(null);
  const [registerOpen, setRegisterOpen] = useState(false);

  // Request modal state
  const [clinicArea, setClinicArea] = useState("");
  const [urgency, setUrgency] = useState<"routine" | "urgent" | "critical">("urgent");
  const [reqMessage, setReqMessage] = useState("");
  const [submittingReq, setSubmittingReq] = useState(false);
  const [requestRef, setRequestRef] = useState<string | null>(null);
  const [reqError, setReqError] = useState<string | null>(null);

  // Register modal state
  const [regName, setRegName] = useState("");
  const [regSpecies, setRegSpecies] = useState<"dog" | "cat">("dog");
  const [regBloodType, setRegBloodType] = useState(DOG_TYPES[0]);
  const [regWeight, setRegWeight] = useState("22");
  const [regArea, setRegArea] = useState("");
  const [regCity, setRegCity] = useState("Dhaka");
  const [regVaccinated, setRegVaccinated] = useState(true);
  const [regError, setRegError] = useState<string | null>(null);

  const compatibleTypes = useMemo(
    () => getCompatibleDonorTypes(species, recipientType),
    [species, recipientType],
  );

  const allDonors = useMemo(() => [...localDonors, ...BLOOD_DONORS], [localDonors]);

  const filteredDonors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allDonors.filter((d) => {
      if (d.species !== species) return false;
      if (q && !`${d.petName} ${d.area} ${d.city} ${d.bloodType}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allDonors, species, query]);

  const handleSpeciesChange = (val: string) => {
    const next = val === "cat" ? "cat" : "dog";
    setSpecies(next);
    setRecipientType(next === "cat" ? CAT_TYPES[0] : DOG_TYPES[0]);
  };

  const openRequestModal = (donor: BloodDonorPublic) => {
    setSelectedDonor(donor);
    setRequestRef(null);
    setReqError(null);
    setClinicArea(`${donor.area}, ${donor.city}`);
    setReqMessage("");
    setUrgency("urgent");
  };

  const handleConfirmRequest = async () => {
    if (!selectedDonor || submittingReq) return;
    setReqError(null);
    if (clinicArea.trim().length < 2 || reqMessage.trim().length < 10) {
      setReqError("Please enter the clinic area and a short message (at least 10 characters).");
      return;
    }
    setSubmittingReq(true);
    try {
      const res = await fetch("/api/donors/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          donorId: selectedDonor.id,
          species: selectedDonor.species,
          neededBloodType: recipientType,
          clinicArea: clinicArea.trim(),
          urgency,
          message: reqMessage.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setReqError(json?.error || "Could not submit request. Please try again.");
        return;
      }
      setRequestRef(json.referenceId || "REQUESTED");
    } catch {
      setReqError("Network error while sending donor request.");
    } finally {
      setSubmittingReq(false);
    }
  };

  const handleRegisterDonor = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    const weightNum = Number(regWeight);
    if (!regName.trim() || !regArea.trim() || !regCity.trim() || Number.isNaN(weightNum) || weightNum < 2) {
      setRegError("Please fill in pet name, valid weight (kg), area, and city.");
      return;
    }
    const created: BloodDonorPublic = {
      id: `local-donor-${Date.now().toString(36)}`,
      petName: regName.trim().slice(0, 60),
      species: regSpecies,
      bloodType: regBloodType,
      weightKg: weightNum,
      vaccinated: regVaccinated,
      area: regArea.trim().slice(0, 80),
      city: regCity.trim().slice(0, 60),
      available: true,
      verified: false,
      badge: "Community Donor (Pending Review)",
    };
    const next = [created, ...localDonors];
    setLocalDonors(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    setRegisterOpen(false);
    setRegName("");
    setRegArea("");
    setSpecies(regSpecies);
  };

  const typeOptions = species === "cat" ? CAT_TYPES : DOG_TYPES;

  return (
    <div className="space-y-8">
      {/* Controls & Compatibility Engine */}
      <div className="glass-tile gpu-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <GlassTabs
              aria-label="Filter donor species"
              value={species}
              onValueChange={handleSpeciesChange}
              options={[
                { value: "dog", label: "Dogs (DEA 1.1)" },
                { value: "cat", label: "Cats (A / B / AB)" },
              ]}
            />

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Recipient Blood Type Compatibility Checker
              </p>
              <div className="flex flex-wrap gap-2">
                {typeOptions.map((type) => {
                  const active = recipientType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setRecipientType(type)}
                      className={`min-h-10 rounded-full border px-4 text-xs font-semibold transition-colors sm:text-sm ${
                        active
                          ? "border-rose-500/60 bg-rose-600 text-white"
                          : "border-border bg-background/70 text-foreground hover:bg-muted"
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Compatible donor types:{" "}
                <span className="font-semibold text-foreground">{compatibleTypes.join(" · ")}</span>
              </p>
            </div>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
            <label className="relative flex-1 lg:w-64">
              <span className="sr-only">Search donors by area, city or name</span>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by area or city..."
                className="min-h-11 w-full rounded-full border border-border bg-background/80 pl-10 pr-4 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/40 sm:text-sm"
              />
            </label>
            <GlassButton
              type="button"
              material="tinted"
              className="min-h-11 shrink-0 justify-center bg-rose-600 px-5 text-white hover:bg-rose-700"
              onClick={() => {
                setRegSpecies(species);
                setRegBloodType(species === "cat" ? CAT_TYPES[0] : DOG_TYPES[0]);
                setRegisterOpen(true);
              }}
            >
              <Plus className="size-4" /> Register Donor
            </GlassButton>
          </div>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4 text-sm text-foreground/90">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <p>
          <span className="font-semibold">Privacy-first donor matching:</span> Raw owner phone numbers are never publicly displayed. Submit a consent request with your clinic details and PawNir relays it securely.
        </p>
      </div>

      {/* Donor Grid — 2 columns side-by-side on mobile */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
        {filteredDonors.map((donor) => {
          const isMatch = compatibleTypes.some(
            (t) => t.toLowerCase() === donor.bloodType.toLowerCase(),
          );
          const shortType = donor.bloodType.replace(/\s*\(Universal\)/i, "").trim();
          return (
            <article
              key={donor.id}
              className="glass-tile gpu-card flex flex-col justify-between rounded-2xl p-3 sm:rounded-3xl sm:p-5"
            >
              <div>
                <div className="flex flex-col items-start justify-between gap-1.5 sm:flex-row">
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-sm font-bold tracking-tight sm:text-lg">
                      {donor.petName}
                    </h2>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground sm:text-xs">
                      <MapPin className="size-3 shrink-0" />
                      <span className="truncate">
                        {donor.area}, {donor.city}
                      </span>
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-rose-200/80 bg-rose-50/90 px-2.5 py-0.5 text-[10px] font-bold text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                    <span className="size-1.5 rounded-full bg-rose-500" aria-hidden="true" />
                    {shortType}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] sm:mt-4 sm:gap-2 sm:text-xs">
                  {isMatch && (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
                      Match
                    </span>
                  )}
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
                    <Weight className="size-2.5" /> {donor.weightKg}kg
                  </span>
                  <span className="hidden rounded-full bg-muted px-2 py-0.5 text-muted-foreground sm:inline-flex">
                    {donor.vaccinated ? "Vaccinated" : "Check status"}
                  </span>
                </div>

                <p className="mt-2 line-clamp-1 text-[10px] text-muted-foreground sm:mt-3 sm:text-xs">
                  {donor.badge}
                </p>
              </div>

              <div className="mt-3.5 sm:mt-5">
                <GlassButton
                  type="button"
                  disabled={!donor.available}
                  className="min-h-10 w-full justify-center text-[11px] sm:min-h-11 sm:text-sm"
                  onClick={() => openRequestModal(donor)}
                >
                  <HeartPulse className="size-3.5" />
                  {donor.available ? "Request" : "Resting"}
                </GlassButton>
              </div>
            </article>
          );
        })}
      </div>

      {filteredDonors.length === 0 && (
        <div className="glass-tile rounded-3xl p-8 text-center text-sm text-muted-foreground">
          No donors match that filter yet. Try clearing the search or registering a donor.
        </div>
      )}

      {/* Consent Request Modal */}
      <GlassDialog open={Boolean(selectedDonor)} onOpenChange={(open: boolean) => !open && setSelectedDonor(null)}>
        <GlassDialogContent className="max-w-md">
          <div className="space-y-1">
            <GlassDialogTitle>
              Request match with {selectedDonor?.petName}
            </GlassDialogTitle>
            <GlassDialogDescription>
              {selectedDonor?.bloodType} · {selectedDonor?.area}, {selectedDonor?.city}. Your contact request is relayed privately.
            </GlassDialogDescription>
          </div>

          {requestRef ? (
            <div className="space-y-4 py-3 text-center">
              <CheckCircle2 className="mx-auto size-10 text-emerald-500" />
              <div className="space-y-1">
                <p className="font-semibold">Request Logged Privately</p>
                <p className="text-xs text-muted-foreground">
                  Reference ID: <span className="font-mono font-semibold text-foreground">{requestRef}</span>
                </p>
              </div>
              <p className="text-sm text-muted-foreground">
                We will share your clinic details with the donor owner after verification. For immediate emergencies, dial 16358.
              </p>
              <GlassButton type="button" className="min-h-11 w-full justify-center" onClick={() => setSelectedDonor(null)}>
                Done
              </GlassButton>
            </div>
          ) : (
            <div className="space-y-4 pt-2">
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Vet Clinic & Area</span>
                <input
                  type="text"
                  value={clinicArea}
                  onChange={(e) => setClinicArea(e.target.value)}
                  placeholder="e.g., Central Vet Hospital, Dhanmondi"
                  className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-sm"
                />
              </label>

              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Urgency Level</span>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as "routine" | "urgent" | "critical")}
                  className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-sm"
                >
                  <option value="critical">Critical (Needed within hours)</option>
                  <option value="urgent">Urgent (Needed today / tomorrow)</option>
                  <option value="routine">Routine (Scheduled surgery)</option>
                </select>
              </label>

              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Case Details (no sensitive info needed)</span>
                <textarea
                  rows={3}
                  value={reqMessage}
                  onChange={(e) => setReqMessage(e.target.value)}
                  placeholder="Briefly describe the patient's condition and vet supervision..."
                  className="w-full rounded-xl border border-border bg-background/80 p-3 text-sm"
                />
              </label>

              {reqError && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {reqError}
                </p>
              )}

              <div className="pt-1">
                <GlassSlideToConfirm
                  onConfirm={() => {
                    void handleConfirmRequest();
                  }}
                >
                  {submittingReq ? "Submitting..." : "Slide to send consent request"}
                </GlassSlideToConfirm>
              </div>
            </div>
          )}
        </GlassDialogContent>
      </GlassDialog>

      {/* Register Donor Modal */}
      <GlassDialog open={registerOpen} onOpenChange={setRegisterOpen}>
        <GlassDialogContent className="max-w-md">
          <div className="space-y-1">
            <GlassDialogTitle>Register a Blood Donor Pet</GlassDialogTitle>
            <GlassDialogDescription>
              Saved locally for instant preview and never exposes your phone number publicly.
            </GlassDialogDescription>
          </div>

          <form onSubmit={handleRegisterDonor} className="space-y-3.5 pt-2">
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Pet Name</span>
              <input
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-sm"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Species</span>
                <select
                  value={regSpecies}
                  onChange={(e) => {
                    const next = e.target.value === "cat" ? "cat" : "dog";
                    setRegSpecies(next);
                    setRegBloodType(next === "cat" ? CAT_TYPES[0] : DOG_TYPES[0]);
                  }}
                  className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3 text-sm"
                >
                  <option value="dog">Dog</option>
                  <option value="cat">Cat</option>
                </select>
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Blood Type</span>
                <select
                  value={regBloodType}
                  onChange={(e) => setRegBloodType(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3 text-sm"
                >
                  {(regSpecies === "cat" ? CAT_TYPES : DOG_TYPES).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Weight (kg)</span>
                <input
                  type="number"
                  min={2}
                  max={90}
                  step="0.5"
                  value={regWeight}
                  onChange={(e) => setRegWeight(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3 text-sm"
                />
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">City</span>
                <input
                  required
                  value={regCity}
                  onChange={(e) => setRegCity(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3 text-sm"
                />
              </label>
            </div>

            <label className="block space-y-1 text-sm">
              <span className="font-medium">Area / Neighborhood</span>
              <input
                required
                value={regArea}
                onChange={(e) => setRegArea(e.target.value)}
                placeholder="e.g., Dhanmondi, Uttara, Panchlaish"
                className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-sm"
              />
            </label>

            <label className="flex items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={regVaccinated}
                onChange={(e) => setRegVaccinated(e.target.checked)}
                className="size-4 accent-emerald-600"
              />
              <span>Up to date on core vaccinations</span>
            </label>

            {regError && (
              <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {regError}
              </p>
            )}

            <GlassButton
              type="submit"
              material="tinted"
              className="min-h-11 w-full justify-center bg-emerald-700 text-white hover:bg-emerald-800"
            >
              Add Donor Pet
            </GlassButton>
          </form>
        </GlassDialogContent>
      </GlassDialog>
    </div>
  );
}
