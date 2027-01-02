"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  Building2,
  CalendarClock,
  Check,
  Clock,
  Copy,
  ExternalLink,
  GraduationCap,
  Heart,
  HeartHandshake,
  List,
  Loader2,
  Map as MapIcon,
  MapPin,
  Navigation,
  Phone,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Stethoscope,
  X,
} from "lucide-react";
import { GlassButton, GlassTabs } from "@/components/liquid-glass";
import { Switch } from "@/components/liquid-glass/controls/Switch";
import { toast } from "@/components/liquid-glass/glass-toast";
import { ShareButton } from "@/components/shared/ShareButton";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { getDistrictCoordinates } from "@/data/district-coordinates";
import {
  BANGLADESH_DIVISIONS,
  VETS,
  VET_STATS,
  type BangladeshDivision,
  type VetClinicType,
} from "@/data/vets";
import { distanceKm, formatDistance, requestUserLocation, type GeoCoords } from "@/lib/geo";

const VetMap = dynamic(() => import("./VetMap").then((mod) => mod.VetMap), {
  ssr: false,
  loading: () => <MapLoadingFallback />,
});

const BookingDialog = dynamic(
  () => import("./BookingDialog").then((mod) => mod.BookingDialog),
  { ssr: false },
);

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

const PAGE_SIZE = 12;

const CLINIC_TYPE_STYLE: Record<
  VetClinicType,
  { label: string; badgeClass: string; Icon: typeof Stethoscope }
> = {
  Private: {
    label: "Private",
    badgeClass:
      "border-amber-200/80 bg-amber-50/90 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300",
    Icon: Stethoscope,
  },
  University: {
    label: "University",
    badgeClass:
      "border-blue-200/80 bg-blue-50/90 text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-300",
    Icon: GraduationCap,
  },
  Government: {
    label: "Govt / DLS",
    badgeClass: "border-border bg-muted text-foreground/80",
    Icon: Building2,
  },
  NGO: {
    label: "NGO",
    badgeClass:
      "border-emerald-200/80 bg-emerald-50/90 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300",
    Icon: HeartHandshake,
  },
};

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

export function VetDirectoryClient() {
  const search = useSyncExternalStore(
    subscribeToSearch,
    getSearchSnapshot,
    getServerSearchSnapshot,
  );
  const params = new URLSearchParams(search);
  const emergency = params.get("emergency");

  return (
    <VetDirectoryClientInner
      key={search}
      initialQuery={(params.get("q") ?? "").slice(0, 100)}
      initialEmergency={emergency === "1" || emergency === "true"}
    />
  );
}

const emptySubscribe = () => () => {};

function VetDirectoryClientInner({
  initialQuery,
  initialEmergency,
}: {
  initialQuery: string;
  initialEmergency: boolean;
}) {
  const { t } = useLanguage();
  const { profile, toggleFavorite } = useAuth();
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [query, setQuery] = useState(initialQuery);
  const [division, setDivision] = useState<DivFilter>("All");
  const [clinicType, setClinicType] = useState<TypeFilter>("All");
  const [emergencyOnly, setEmergencyOnly] = useState(initialEmergency);
  const [view, setView] = useState<ViewMode>("list");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [bookingVetId, setBookingVetId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [userCoords, setUserCoords] = useState<GeoCoords | null>(null);
  const [locating, setLocating] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeFilterCount =
    (query.trim() ? 1 : 0) +
    (division !== "All" ? 1 : 0) +
    (clinicType !== "All" ? 1 : 0) +
    (emergencyOnly ? 1 : 0) +
    (userCoords ? 1 : 0);

  const mobileExtraFilterCount =
    (division !== "All" ? 1 : 0) +
    (clinicType !== "All" ? 1 : 0) +
    (emergencyOnly ? 1 : 0) +
    (userCoords ? 1 : 0);

  const filteredWithDistance = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = VETS.filter((vet) => {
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
    }).map((vet) => {
      if (!userCoords) return { vet, km: null as number | null };
      const distCoords = getDistrictCoordinates(vet.district);
      return {
        vet,
        km: distCoords ? distanceKm(userCoords, distCoords) : null,
      };
    });

    if (userCoords) {
      list.sort((a, b) => {
        if (a.km !== null && b.km !== null) return a.km - b.km;
        if (a.km !== null) return -1;
        if (b.km !== null) return 1;
        return 0;
      });
    }

    return list;
  }, [query, division, clinicType, emergencyOnly, userCoords]);

  const filtered = useMemo(
    () => filteredWithDistance.map((item) => item.vet),
    [filteredWithDistance],
  );
  const visibleItems = useMemo(
    () => filteredWithDistance.slice(0, visibleCount),
    [filteredWithDistance, visibleCount],
  );

  const toggleNearMe = async () => {
    if (userCoords) {
      setUserCoords(null);
      return;
    }
    setLocating(true);
    try {
      const coords = await requestUserLocation();
      setUserCoords(coords);
      setVisibleCount(PAGE_SIZE);
      toast.success("Sorting by nearest district");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not access GPS location");
    } finally {
      setLocating(false);
    }
  };

  const copyPhone = async (id: string, phone: string, name: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(phone);
      }
      setCopiedId(id);
      toast.success(`Copied ${phone}`, { description: name });
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      toast.error("Could not copy phone number");
    }
  };

  const resetFilters = () => {
    setQuery("");
    setDivision("All");
    setClinicType("All");
    setEmergencyOnly(false);
    setUserCoords(null);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="min-w-0 space-y-4 sm:space-y-6">
      {/* DLS 16358 Banner */}
      <div className="glass-tile flex items-center justify-between gap-3 rounded-[24px] border-emerald-600/30 bg-emerald-600/10 p-3.5 sm:rounded-[28px] sm:p-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-emerald-900 sm:text-sm dark:text-emerald-200">
            {t.vetsUI.helplineTitle}
          </p>
          <p className="mt-0.5 hidden text-xs text-emerald-800/80 sm:block dark:text-emerald-300/80">
            {t.vetsUI.helplineSub}
          </p>
        </div>
        <GlassButton
          material="tinted"
          className="min-h-10 shrink-0 bg-emerald-700 px-3.5 text-xs text-white hover:bg-emerald-800 sm:min-h-11 sm:px-4 sm:text-sm dark:bg-emerald-600"
          asChild
        >
          <a href="tel:16358">
            <Phone className="size-3.5 sm:size-4" /> {t.vetsUI.call16358}
          </a>
        </GlassButton>
      </div>

      {/* Filters — compact on mobile so cards appear immediately above the fold */}
      <div className="glass-tile min-w-0 space-y-3 rounded-[24px] p-3.5 sm:rounded-[28px] sm:p-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              name="vet-search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder={t.vetsUI.searchPlaceholder}
              aria-label="Search veterinary clinics"
              className="min-h-11 w-full rounded-xl border border-border bg-background/85 pl-10 pr-4 text-base outline-none transition-[border-color,box-shadow] focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 sm:text-sm"
            />
          </div>
          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <button
              type="button"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((o) => !o)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors sm:hidden ${
                filtersOpen || mobileExtraFilterCount > 0
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background/80 text-foreground hover:bg-muted"
              }`}
            >
              <SlidersHorizontal className="size-3.5" />
              <span>{t.vetsUI.filters}</span>
              {mobileExtraFilterCount > 0 && (
                <span className="inline-flex size-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white">
                  {mobileExtraFilterCount}
                </span>
              )}
            </button>

            <span className="text-xs font-medium text-muted-foreground sm:hidden">
              {filtered.length}{" "}
              {filtered.length === 1 ? t.vetsUI.resultsSingle : t.vetsUI.resultsPlural}
            </span>

            <GlassTabs<ViewMode>
              aria-label="Toggle list or map view"
              size="sm"
              value={view}
              onValueChange={setView}
              options={[
                { value: "list", label: t.vetsDirectory.listView, icon: <List className="size-3.5" /> },
                { value: "map", label: t.vetsDirectory.mapView, icon: <MapIcon className="size-3.5" /> },
              ]}
            />
          </div>
        </div>

        <div className={filtersOpen ? "space-y-3" : "hidden space-y-3 sm:block"}>
          <div className="scrollbar-none scroll-strip-fade flex gap-1.5 overflow-x-auto pb-1 pr-6">
            <button
              type="button"
              onClick={() => {
                setDivision("All");
                setVisibleCount(PAGE_SIZE);
              }}
              aria-pressed={division === "All"}
              className={`min-h-10 shrink-0 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                division === "All"
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.vetsUI.allClinics} ({VET_STATS.totalClinics})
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
                className={`min-h-10 shrink-0 rounded-full px-3.5 text-xs font-semibold transition-colors ${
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
              autoComplete="off"
              value={clinicType}
              onChange={(e) => {
                setClinicType(e.target.value as TypeFilter);
                setVisibleCount(PAGE_SIZE);
              }}
              className="min-h-10 rounded-xl border border-border bg-background/85 px-3 text-base font-medium outline-none focus:border-emerald-600 sm:text-sm"
            >
              <option value="All">{t.vetsUI.allTypes}</option>
              <option value="Private">{t.vetsUI.typePrivate}</option>
              <option value="University">{t.vetsUI.typeUniversity}</option>
              <option value="Government">{t.vetsUI.typeGovernment}</option>
              <option value="NGO">{t.vetsUI.typeNgo}</option>
            </select>

            <div className="inline-flex min-h-10 items-center rounded-full border border-border/80 bg-surface/85 px-3">
              <Switch
                size="sm"
                color="#e11d48"
                theme={mounted && resolvedTheme === "dark" ? "dark" : "light"}
                checked={emergencyOnly}
                onChange={(checked) => {
                  setEmergencyOnly(checked);
                  setVisibleCount(PAGE_SIZE);
                }}
                label={t.vetsUI.emergencyOnly}
                labelSide="right"
              />
            </div>

            <button
              type="button"
              aria-pressed={Boolean(userCoords)}
              disabled={locating}
              onClick={() => void toggleNearMe()}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                userCoords
                  ? "border-emerald-600 bg-emerald-700 text-white dark:bg-emerald-600"
                  : "border-border bg-background/80 text-foreground hover:bg-muted"
              }`}
            >
              {locating ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Navigation className="size-3.5" />
              )}
              <span>
                {locating
                  ? t.vetsUI.locating
                  : userCoords
                    ? t.vetsUI.nearMeActive
                    : t.vetsUI.nearMe}
              </span>
            </button>

            <div className="ml-auto flex items-center gap-2">
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex min-h-9 items-center gap-1 rounded-full border border-border bg-muted px-2.5 text-[11px] font-semibold text-foreground hover:bg-muted/80"
                >
                  <X className="size-3" /> {t.vetsUI.clearFilters} ({activeFilterCount})
                </button>
              )}
              <span className="hidden text-xs font-medium text-muted-foreground sm:inline">
                {filtered.length}{" "}
                {filtered.length === 1 ? t.vetsUI.resultsSingle : t.vetsUI.resultsPlural}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Results: ultra-fast CSS .glass-tile 2-col mobile grid with Kuttawaala VetCard styling */}
      {filtered.length === 0 ? (
        <div className="glass-tile rounded-[28px] p-8 text-center">
          <Stethoscope className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">{t.vetsUI.noMatch}</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-2 min-h-11 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            {t.vetsUI.resetAll}
          </button>
        </div>
      ) : view === "map" ? (
        <VetMap vets={filtered} onBook={(vetId) => setBookingVetId(vetId)} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
            {visibleItems.map(({ vet, km }) => {
              const typeMeta = CLINIC_TYPE_STYLE[vet.type];
              const TypeIcon = typeMeta.Icon;
              const isFav = profile.favorites.includes(vet.id);

              return (
                <article
                  key={vet.id}
                  className="glass-tile gpu-card cv-auto flex h-full min-w-0 flex-col justify-between rounded-[24px] p-3 sm:rounded-[28px] sm:p-5"
                >
                  <div className="min-w-0">
                    {/* Top Metadata Row + Share/Heart Actions */}
                    <div className="flex items-start justify-between gap-1">
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="inline-flex items-center gap-0.5 rounded-full border border-border/80 bg-muted/80 px-2 py-0.5 text-[10px] font-semibold">
                          <MapPin className="size-2.5 text-emerald-600 dark:text-emerald-400" />
                          <span className="max-w-[66px] truncate sm:max-w-none">{vet.district}</span>
                        </span>
                        <span
                          className={`inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${typeMeta.badgeClass}`}
                        >
                          <TypeIcon className="size-2.5" />
                          {typeMeta.label}
                        </span>
                        {vet.emergency24h && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-rose-200/80 bg-rose-50/90 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                            <span className="size-1.5 rounded-full bg-rose-500" />
                            24/7
                          </span>
                        )}
                        {km !== null && (
                          <span
                            title="Approximate distance from your GPS to district center"
                            className="inline-flex items-center rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-emerald-800 dark:text-emerald-300"
                          >
                            ~{formatDistance(km)}
                          </span>
                        )}
                        {vet.bookable && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-600/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                            <ShieldCheck className="size-2.5" /> Book
                          </span>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-0.5">
                        <ShareButton
                          compact
                          title={`${vet.name} (${vet.district})`}
                          text={`${vet.address} · Phone: ${vet.usesHelpline ? "16358 (DLS)" : vet.phone}`}
                          url={vet.mapUrl}
                          ariaLabel={`Share ${vet.name}`}
                        />
                        <button
                          type="button"
                          onClick={() => toggleFavorite(vet.id, vet.name)}
                          aria-label={
                            isFav
                              ? `${t.vetsUI.removeFavorite}: ${vet.name}`
                              : `${t.vetsUI.savedFavorite}: ${vet.name}`
                          }
                          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border/70 bg-background/75 text-muted-foreground transition-colors hover:text-rose-500"
                        >
                          <Heart className={`size-3.5 ${isFav ? "fill-rose-500 text-rose-500" : ""}`} />
                        </button>
                      </div>
                    </div>

                    <h2 className="mt-2.5 line-clamp-2 font-display text-sm font-bold leading-snug sm:text-base">
                      {vet.name}
                    </h2>

                    <div className="mt-2 space-y-1.5 text-[11px] text-muted-foreground sm:text-xs">
                      <p className="flex items-start gap-1.5">
                        <MapPin className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/80" />
                        <span className="line-clamp-2 leading-snug">{vet.address}</span>
                      </p>
                      <p
                        className={`flex items-center gap-1.5 ${
                          vet.emergency24h
                            ? "font-semibold text-rose-600 dark:text-rose-400"
                            : ""
                        }`}
                      >
                        <Clock className="size-3.5 shrink-0 text-muted-foreground/80" />
                        <span className="line-clamp-1">{vet.hours}</span>
                      </p>
                    </div>
                  </div>

                  {/* Phone + Copy & Call / Directions Bar (full phone legible on 360px 2-col cards) */}
                  <div className="mt-3 border-t border-border/60 pt-2.5 sm:mt-4 sm:pt-3">
                    <div className="flex items-center justify-between gap-1 rounded-xl border border-border/70 bg-background/70 py-1 pl-2 pr-1 text-[10.5px] tracking-tight sm:px-2.5 sm:text-xs sm:tracking-normal">
                      <span className="flex min-w-0 items-center gap-1 font-semibold tabular-nums text-foreground">
                        <Phone className="hidden size-3 shrink-0 text-emerald-600 sm:block dark:text-emerald-400" />
                        <span className="truncate">
                          {vet.usesHelpline ? "16358 (DLS)" : vet.phone}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => void copyPhone(vet.id, vet.phone, vet.name)}
                        aria-label={`Copy phone number for ${vet.name}`}
                        className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:size-8"
                      >
                        {copiedId === vet.id ? (
                          <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="size-3.5" />
                        )}
                      </button>
                    </div>

                    <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:mt-2 sm:gap-2">
                      <a
                        href={`tel:${vet.phone.replace(/[^\d+]/g, "")}`}
                        className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl bg-emerald-700 px-2 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-800 sm:min-h-11 sm:text-xs dark:bg-emerald-600"
                      >
                        <Phone className="size-3" /> {t.vetsUI.call}
                      </a>
                      <a
                        href={vet.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-border bg-background/85 px-1.5 text-[11px] font-semibold transition-colors hover:bg-muted sm:min-h-11 sm:px-2 sm:text-xs"
                      >
                        <span className="sm:hidden">{t.vetsDirectory.mapView}</span>
                        <span className="hidden truncate sm:inline">{t.vetsUI.directions}</span>
                        <ExternalLink className="size-3 shrink-0" />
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
              );
            })}
          </div>

          {visibleCount < filtered.length && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                className="glass-tile inline-flex min-h-11 items-center justify-center rounded-full px-6 text-sm font-semibold text-foreground transition-[background-color,transform] duration-150 hover:bg-muted active:scale-[0.98]"
              >
                {t.vetsUI.showMore} ({filtered.length - visibleCount})
              </button>
            </div>
          )}
        </>
      )}

      {bookingVetId && (
        <BookingDialog
          vetId={bookingVetId}
          open
          onOpenChange={(open) => {
            if (!open) setBookingVetId(null);
          }}
        />
      )}
    </div>
  );
}
