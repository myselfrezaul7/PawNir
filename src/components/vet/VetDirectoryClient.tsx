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
import { GlassButton, GlassTabs } from "@/components/liquid-glass";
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
      className="flex h-[420px] w-full items-center justify-center rounded-3xl border border-border bg-muted text-sm font-medium text-muted-foreground sm:h-[560px]"
    >
      {t.vetsDirectory.mapLoading}
    </div>
  );
}

type DivFilter = "All" | BangladeshDivision;
type TypeFilter = "All" | VetClinicType;
type ViewMode = "list" | "map";

const PAGE_SIZE = 20;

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
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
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

  const visibleVets = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);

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
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      {/* DLS 16358 Banner */}
      <div className="glass-tile flex flex-col items-start justify-between gap-3 rounded-3xl border-emerald-600/30 bg-emerald-600/10 p-4 sm:flex-row sm:items-center">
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
      <div className="glass-tile min-w-0 space-y-3 rounded-3xl p-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search clinic, district, address, or service…"
              aria-label="Search veterinary clinics"
              className="min-h-11 w-full rounded-xl border border-border bg-background/85 pl-10 pr-4 text-sm outline-none focus:border-emerald-600"
            />
          </div>
          <GlassTabs<ViewMode>
            aria-label="Toggle list or map view"
            value={view}
            onValueChange={setView}
            options={[
              { value: "list", label: t.vetsDirectory.listView, icon: <List className="size-3.5" /> },
              { value: "map", label: t.vetsDirectory.mapView, icon: <MapIcon className="size-3.5" /> },
            ]}
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setDivision("All");
              setVisibleCount(PAGE_SIZE);
            }}
            aria-pressed={division === "All"}
            className={`min-h-9 shrink-0 rounded-full px-3 text-xs font-semibold transition-colors ${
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
              onClick={() => {
                setDivision(div);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-pressed={division === div}
              className={`min-h-9 shrink-0 rounded-full px-3 text-xs font-semibold transition-colors ${
                division === div
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {div} ({VET_STATS.divisionCounts[div] ?? 0})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by clinic type"
            value={clinicType}
            onChange={(e) => {
              setClinicType(e.target.value as TypeFilter);
              setVisibleCount(PAGE_SIZE);
            }}
            className="min-h-10 rounded-xl border border-border bg-background/85 px-3 text-xs font-medium outline-none focus:border-emerald-600"
          >
            <option value="All">All Clinic Types</option>
            <option value="Private Clinic">Private Clinic</option>
            <option value="Hospital">Hospital</option>
            <option value="University Teaching Hospital">Teaching Hospital</option>
            <option value="Government">Government / DLS</option>
            <option value="NGO">NGO</option>
          </select>

          <button
            type="button"
            aria-pressed={emergencyOnly}
            onClick={() => {
              setEmergencyOnly((v) => !v);
              setVisibleCount(PAGE_SIZE);
            }}
            className={`min-h-10 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              emergencyOnly
                ? "border-rose-600 bg-rose-600 text-white"
                : "border-border bg-background/80 text-muted-foreground hover:text-foreground"
            }`}
          >
            24/7 Emergency Only
          </button>

          <span className="ml-auto text-xs font-medium text-muted-foreground">
            {filtered.length} result{filtered.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      {/* Results: ultra-fast CSS .glass-tile 2-col mobile grid or lazy Leaflet map */}
      {filtered.length === 0 ? (
        <div className="glass-tile rounded-3xl p-8 text-center">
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
        <>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
            {visibleVets.map((vet) => (
              <article
                key={vet.id}
                className="glass-tile gpu-card cv-auto flex h-full min-w-0 flex-col justify-between rounded-2xl p-3 sm:rounded-3xl sm:p-5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold">
                      {vet.district}
                    </span>
                    {vet.emergency24h && (
                      <span className="rounded-full bg-rose-600/15 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:text-rose-300">
                        24/7
                      </span>
                    )}
                    {vet.bookable && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-600/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                        <ShieldCheck className="size-2.5" /> Book
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2 line-clamp-2 font-display text-sm font-bold leading-snug sm:mt-2.5 sm:text-base">
                    {vet.name}
                  </h2>
                  <p className="mt-1 flex items-start gap-1 text-[11px] text-muted-foreground sm:text-xs">
                    <MapPin className="mt-0.5 size-3 shrink-0" />
                    <span className="line-clamp-2">{vet.address}</span>
                  </p>
                  <p className="mt-1 hidden text-[11px] font-medium text-muted-foreground sm:block">
                    {vet.hours}
                  </p>
                </div>

                <div className="mt-3 border-t border-border/60 pt-2.5 sm:mt-4 sm:pt-3">
                  <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs">
                    <span className="truncate font-semibold">
                      {vet.usesHelpline ? "16358 (DLS)" : vet.phone}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyPhone(vet.phone, vet.name)}
                      aria-label={`Copy phone number for ${vet.name}`}
                      className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <Copy className="size-3.5" />
                    </button>
                  </div>

                  <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:mt-2 sm:gap-2">
                    <a
                      href={`tel:${vet.phone.replace(/[^\d+]/g, "")}`}
                      className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl bg-emerald-700 px-2 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-800 sm:min-h-11 sm:text-xs dark:bg-emerald-600"
                    >
                      <Phone className="size-3" /> Call
                    </a>
                    <a
                      href={vet.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-border bg-background/85 px-2 text-[11px] font-semibold transition-colors hover:bg-muted sm:min-h-11 sm:text-xs"
                    >
                      <ExternalLink className="size-3" /> Map
                    </a>
                  </div>

                  {vet.bookable && (
                    <button
                      type="button"
                      onClick={() => setBookingVetId(vet.id)}
                      aria-label={`${t.vetsDirectory.bookAria} ${vet.name}`}
                      className="mt-1.5 inline-flex min-h-10 w-full items-center justify-center gap-1 rounded-xl bg-emerald-600 px-2 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-700 sm:mt-2 sm:min-h-11 sm:text-xs"
                    >
                      <CalendarClock className="size-3" aria-hidden="true" />
                      {t.booking.open}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>

          {visibleCount < filtered.length && (
            <div className="flex justify-center pt-2">
              <GlassButton
                type="button"
                onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                className="min-h-11 px-6"
              >
                Show {Math.min(PAGE_SIZE, filtered.length - visibleCount)} more clinics (
                {filtered.length - visibleCount} left)
              </GlassButton>
            </div>
          )}
        </>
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
