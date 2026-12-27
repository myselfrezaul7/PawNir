"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import {
  CalendarClock,
  Copy,
  ExternalLink,
  List,
  Map as MapIcon,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { toast } from "@/components/liquid-glass/glass-toast";
import { BookingDialog } from "@/components/vet/BookingDialog";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  BANGLADESH_DIVISIONS,
  VETS,
  VET_STATS,
  type BangladeshDivision,
  type VetClinicType,
} from "@/data/vets";

const VetMap = dynamic(() => import("./VetMap").then((mod) => mod.VetMap), {
  ssr: false,
  loading: () => <MapLoadingFallback />,
});

function MapLoadingFallback() {
  const { t } = useLanguage();
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex h-[420px] w-full items-center justify-center rounded-2xl border border-border bg-muted text-sm font-medium text-muted-foreground sm:h-[560px]"
    >
      {t.vetsDirectory.mapLoading}
    </div>
  );
}

type DivFilter = "All" | BangladeshDivision;
type TypeFilter = "All" | VetClinicType;
type ViewMode = "list" | "map";

export function VetDirectoryClient({
  initialQuery = "",
  initialEmergency = false,
}: {
  initialQuery?: string;
  initialEmergency?: boolean;
} = {}) {
  const { t } = useLanguage();
  const [query, setQuery] = useState(initialQuery);
  const [division, setDivision] = useState<DivFilter>("All");
  const [clinicType, setClinicType] = useState<TypeFilter>("All");
  const [emergencyOnly, setEmergencyOnly] = useState(initialEmergency);
  const [view, setView] = useState<ViewMode>("list");
  const [bookingVetId, setBookingVetId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VETS.filter((vet) => {
      if (division !== "All" && vet.division !== division) return false;
      if (clinicType !== "All" && vet.type !== clinicType) return false;
      if (emergencyOnly && !vet.emergency24h) return false;
      if (!q) return true;
      return (
        vet.name.toLowerCase().includes(q) ||
        vet.district.toLowerCase().includes(q) ||
        vet.division.toLowerCase().includes(q) ||
        vet.address.toLowerCase().includes(q) ||
        vet.phone.toLowerCase().includes(q) ||
        vet.services.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [query, division, clinicType, emergencyOnly]);

  const copyPhone = (phone: string, name: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(phone);
    }
    toast.success(`Copied ${phone}`, { description: name });
  };

  const resetFilters = () => {
    setQuery("");
    setDivision("All");
    setClinicType("All");
    setEmergencyOnly(false);
  };

  return (
    <div className="min-w-0 space-y-6">
      {/* DLS 16358 Banner */}
      <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-emerald-600/30 bg-emerald-600/10 p-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
            National Toll-Free Vet Helpline: 16358 (DLS)
          </p>
          <p className="mt-0.5 text-xs text-emerald-800/80 dark:text-emerald-300/80">
            Reach government district veterinary officers across all 64 districts of Bangladesh.
          </p>
        </div>
        <GlassButton
          material="tinted"
          className="min-h-11 shrink-0 bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600"
          asChild
        >
          <a href="tel:16358">
            <Phone className="size-4" /> Call 16358
          </a>
        </GlassButton>
      </div>

      {/* Filters */}
      <div className="min-w-0 space-y-3 rounded-2xl border border-border bg-surface p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search clinic, district, address, or service…"
            aria-label="Search veterinary clinics"
            className="min-h-11 w-full rounded-xl border border-border bg-background pl-10 pr-4 text-sm outline-none focus:border-emerald-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDivision("All")}
            aria-pressed={division === "All"}
            className={`min-h-11 rounded-full px-3 text-xs font-semibold transition-colors ${
              division === "All"
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            All ({VET_STATS.totalClinics})
          </button>
          {BANGLADESH_DIVISIONS.map((div) => (
            <button
              key={div}
              type="button"
              onClick={() => setDivision(div)}
              aria-pressed={division === div}
              className={`min-h-11 rounded-full px-3 text-xs font-semibold transition-colors ${
                division === div
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {div} ({VET_STATS.divisionCounts[div] ?? 0})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <select
            aria-label="Filter by clinic type"
            value={clinicType}
            onChange={(e) => setClinicType(e.target.value as TypeFilter)}
            className="min-h-11 max-w-full rounded-xl border border-border bg-background px-3 text-xs font-medium"
          >
            <option value="All">All Clinic Types</option>
            <option value="Private">Private Clinics</option>
            <option value="University">University Teaching Hospitals</option>
            <option value="Government">Government Hospitals</option>
            <option value="NGO">Animal Welfare NGOs</option>
          </select>

          <button
            type="button"
            onClick={() => setEmergencyOnly((prev) => !prev)}
            aria-pressed={emergencyOnly}
            className={`min-h-11 rounded-xl border px-3 text-xs font-semibold transition-colors ${
              emergencyOnly
                ? "border-rose-600 bg-rose-600/15 text-rose-700 dark:text-rose-300"
                : "border-border bg-background text-muted-foreground hover:text-foreground"
            }`}
          >
            24/7 &amp; Emergency Only ({VET_STATS.emergencyCenters})
          </button>

          <div className="ml-auto flex min-w-0 flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Showing {filtered.length} of {VET_STATS.totalClinics}
            </span>
            <div
              role="group"
              aria-label={t.vetsDirectory.viewToggleLabel}
              className="inline-flex shrink-0 items-center rounded-full border border-border bg-background p-1"
            >
              <button
                type="button"
                onClick={() => setView("list")}
                aria-pressed={view === "list"}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
                  view === "list"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <List className="size-3.5" aria-hidden="true" />
                {t.vetsDirectory.listView}
              </button>
              <button
                type="button"
                onClick={() => setView("map")}
                aria-pressed={view === "map"}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
                  view === "map"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <MapIcon className="size-3.5" aria-hidden="true" />
                {t.vetsDirectory.mapView}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results: lazy-loaded map or list */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center">
          <Stethoscope className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">No clinics match your filter.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-2 min-h-11 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            Reset all filters
          </button>
        </div>
      ) : view === "map" ? (
        <VetMap vets={filtered} onBook={(vetId) => setBookingVetId(vetId)} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((vet) => (
            <GlassCard
              key={vet.id}
              className="flex h-full min-w-0 flex-col justify-between rounded-2xl border border-border/70 p-4 sm:p-5"
            >
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold">
                    {vet.district}
                  </span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {vet.type}
                  </span>
                  {vet.emergency24h && (
                    <span className="rounded-full bg-rose-600/15 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                      Emergency
                    </span>
                  )}
                  {vet.bookable && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-600/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      <ShieldCheck className="size-3" /> Bookable
                    </span>
                  )}
                </div>

                <h2 className="mt-3 font-display text-base font-bold leading-snug">{vet.name}</h2>
                <p className="mt-1.5 flex items-start gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="mt-0.5 size-3.5 shrink-0" />
                  <span>{vet.address}</span>
                </p>
                <p className="mt-1.5 text-xs font-medium text-muted-foreground">{vet.hours}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {vet.services.slice(0, 4).map((svc) => (
                    <span
                      key={svc}
                      className="rounded-md border border-border/70 bg-background px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                    >
                      {svc}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 border-t border-border/60 pt-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold">
                    {vet.usesHelpline ? "16358 (DLS Helpline)" : vet.phone}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyPhone(vet.phone, vet.name)}
                    aria-label={`Copy phone number for ${vet.name}`}
                    className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <Copy className="size-3.5" /> Copy
                  </button>
                </div>

                <div className="mt-2 grid grid-cols-2 gap-2">
                  <a
                    href={`tel:${vet.phone.replace(/[^\d+]/g, "")}`}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-600"
                  >
                    <Phone className="size-3.5" /> Call
                  </a>
                  <a
                    href={vet.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-semibold transition-colors hover:bg-muted"
                  >
                    <ExternalLink className="size-3.5" /> Map
                  </a>
                </div>

                {vet.bookable && (
                  <button
                    type="button"
                    onClick={() => setBookingVetId(vet.id)}
                    aria-label={`${t.vetsDirectory.bookAria} ${vet.name}`}
                    className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                  >
                    <CalendarClock className="size-3.5" aria-hidden="true" />
                    {t.booking.open}
                  </button>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <BookingDialog
        vetId={bookingVetId}
        open={bookingVetId !== null}
        onOpenChange={(open) => {
          if (!open) setBookingVetId(null);
        }}
      />
    </div>
  );
}
