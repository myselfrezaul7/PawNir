"use client";

import dynamic from "next/dynamic";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Heart,
  Home,
  List,
  Loader2,
  Map as MapIcon,
  MapPin,
  Navigation,
  Phone,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import { GlassTabs } from "@/components/liquid-glass";
import { toast } from "@/components/liquid-glass/glass-toast";
import { ShareButton } from "@/components/shared/ShareButton";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  FOSTER_DIVISIONS,
  FOSTER_STATS,
  FOSTERS,
  type FosterCategory,
} from "@/data/fosters";
import type { BangladeshDivision } from "@/data/vets";
import { distanceKm, formatDistance, requestUserLocation, type GeoCoords } from "@/lib/geo";
import reviewsJson from "../../../data/reviews.json";

const FosterMap = dynamic(
  () => import("@/components/fosters/FosterMap").then((m) => m.FosterMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] w-full items-center justify-center rounded-3xl border border-border bg-muted text-sm text-muted-foreground sm:h-[540px]">
        Loading Bangladesh shelter map…
      </div>
    ),
  },
);

const PUBLISHED_REVIEWS = reviewsJson.filter((r) => r.status === "published");
const PAGE_SIZE = 12;

type CategoryFilter = "all" | FosterCategory;
type DivFilter = "All" | BangladeshDivision;

const CATEGORY_META: Record<
  FosterCategory,
  { label: string; badgeClass: string }
> = {
  shelter: {
    label: "Shelter",
    badgeClass:
      "border-rose-200/80 bg-rose-50/90 text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300",
  },
  foster: {
    label: "Foster",
    badgeClass:
      "border-emerald-200/80 bg-emerald-50/90 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300",
  },
  boarding: {
    label: "Boarding",
    badgeClass:
      "border-amber-200/80 bg-amber-50/90 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300",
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

export function FostersClient() {
  const search = useSyncExternalStore(
    subscribeToSearch,
    getSearchSnapshot,
    getServerSearchSnapshot,
  );
  const params = new URLSearchParams(search);
  return <FostersClientInner key={search} initialQuery={(params.get("q") ?? "").slice(0, 100)} />;
}

function FostersClientInner({ initialQuery }: { initialQuery: string }) {
  const { t } = useLanguage();
  const { profile, toggleFavorite } = useAuth();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [division, setDivision] = useState<DivFilter>("All");
  const [speciesFilter, setSpeciesFilter] = useState<"all" | "dog" | "cat">("all");
  const [view, setView] = useState<"list" | "map">("list");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [focusedFosterId, setFocusedFosterId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [userCoords, setUserCoords] = useState<GeoCoords | null>(null);
  const [locating, setLocating] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const mapSectionRef = useRef<HTMLDivElement | null>(null);

  const activeFilterCount =
    (query.trim() ? 1 : 0) +
    (category !== "all" ? 1 : 0) +
    (division !== "All" ? 1 : 0) +
    (speciesFilter !== "all" ? 1 : 0) +
    (userCoords ? 1 : 0);

  const mobileExtraFilterCount =
    (division !== "All" ? 1 : 0) +
    (speciesFilter !== "all" ? 1 : 0) +
    (userCoords ? 1 : 0);

  const filteredWithDistance = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = FOSTERS.filter((f) => {
      if (category !== "all" && f.category !== category) return false;
      if (division !== "All" && f.division !== division) return false;
      if (
        speciesFilter !== "all" &&
        !f.species.some((s) => s.toLowerCase().includes(speciesFilter))
      ) {
        return false;
      }
      if (
        q &&
        !`${f.name} ${f.area} ${f.city} ${f.division} ${f.address} ${f.tags.join(" ")}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    }).map((f) => ({
      foster: f,
      km: userCoords ? distanceKm(userCoords, { lat: f.lat, lng: f.lng }) : null,
    }));

    if (userCoords) {
      list.sort((a, b) => (a.km ?? 99999) - (b.km ?? 99999));
    }

    return list;
  }, [query, category, division, speciesFilter, userCoords]);

  const filtered = useMemo(() => filteredWithDistance.map((x) => x.foster), [filteredWithDistance]);
  const visibleItems = useMemo(
    () => filteredWithDistance.slice(0, visibleCount),
    [filteredWithDistance, visibleCount],
  );

  const resetPagination = () => setVisibleCount(PAGE_SIZE);

  const resetFilters = () => {
    setQuery("");
    setCategory("all");
    setDivision("All");
    setSpeciesFilter("all");
    setUserCoords(null);
    setFocusedFosterId(null);
    resetPagination();
  };

  const toggleNearMe = async () => {
    if (userCoords) {
      setUserCoords(null);
      return;
    }
    setLocating(true);
    try {
      const coords = await requestUserLocation();
      setUserCoords(coords);
      resetPagination();
      toast.success("Sorting by nearest shelter or foster");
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

  const handlePinOnMap = (fosterId: string) => {
    setFocusedFosterId(fosterId);
    setView("map");
    window.setTimeout(() => {
      mapSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Control Panel — zero clipped tabs on 360px, collapsible mobile filters */}
      <div className="glass-tile space-y-3 rounded-[24px] p-3.5 sm:rounded-[28px] sm:p-5">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-full">
            <GlassTabs<CategoryFilter>
              aria-label="Filter by shelter or foster type"
              size="sm"
              value={category}
              onValueChange={(v) => {
                setCategory(v);
                setFocusedFosterId(null);
                resetPagination();
              }}
              options={[
                { value: "all", label: t.fostersUI.allTab },
                { value: "shelter", label: t.fostersUI.sheltersTab },
                { value: "foster", label: t.fostersUI.fostersTab },
                { value: "boarding", label: t.fostersUI.boardingTab },
              ]}
            />
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <GlassTabs<"list" | "map">
              aria-label="Toggle list or map view"
              size="sm"
              value={view}
              onValueChange={(next) => {
                setView(next);
                if (next === "list") setFocusedFosterId(null);
              }}
              options={[
                { value: "list", label: t.vetsDirectory.listView, icon: <List className="size-3.5" /> },
                { value: "map", label: t.vetsDirectory.mapView, icon: <MapIcon className="size-3.5" /> },
              ]}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search shelters and foster homes</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              name="foster-search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setFocusedFosterId(null);
                resetPagination();
              }}
              placeholder={t.fostersUI.searchPlaceholder}
              className="min-h-11 w-full rounded-xl border border-border bg-background/85 pl-10 pr-4 text-base outline-none transition-[border-color,box-shadow] focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 sm:text-sm"
            />
          </label>

          {/* Compact mobile action strip: Filters + count + List/Map */}
          <div className="flex items-center justify-between gap-2 sm:hidden">
            <button
              type="button"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((o) => !o)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                filtersOpen || mobileExtraFilterCount > 0
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background/80 text-foreground hover:bg-muted"
              }`}
            >
              <SlidersHorizontal className="size-3.5" />
              <span>{t.fostersUI.filters}</span>
              {mobileExtraFilterCount > 0 && (
                <span className="inline-flex size-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white">
                  {mobileExtraFilterCount}
                </span>
              )}
            </button>

            <span className="text-xs font-semibold text-foreground">
              {filtered.length}{" "}
              {filtered.length === 1 ? t.fostersUI.resultsSingle : t.fostersUI.resultsPlural}
            </span>

            <GlassTabs<"list" | "map">
              aria-label="Toggle list or map view"
              size="sm"
              value={view}
              onValueChange={(next) => {
                setView(next);
                if (next === "list") setFocusedFosterId(null);
              }}
              options={[
                { value: "list", label: t.vetsDirectory.listView, icon: <List className="size-3.5" /> },
                { value: "map", label: t.vetsDirectory.mapView, icon: <MapIcon className="size-3.5" /> },
              ]}
            />
          </div>

          <div className="hidden flex-wrap gap-1.5 sm:flex">
            {(["all", "dog", "cat"] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => {
                  setSpeciesFilter(sp);
                  setFocusedFosterId(null);
                  resetPagination();
                }}
                className={`min-h-11 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                  speciesFilter === sp
                    ? "border-emerald-600 bg-emerald-700 text-white dark:bg-emerald-600"
                    : "border-border bg-background/70 text-foreground hover:bg-muted"
                }`}
              >
                {sp === "all" ? t.fostersUI.allPets : sp === "dog" ? t.fostersUI.dogs : t.fostersUI.cats}
              </button>
            ))}

            <button
              type="button"
              aria-pressed={Boolean(userCoords)}
              disabled={locating}
              onClick={() => void toggleNearMe()}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                userCoords
                  ? "border-emerald-600 bg-emerald-700 text-white dark:bg-emerald-600"
                  : "border-border bg-background/70 text-foreground hover:bg-muted"
              }`}
            >
              {locating ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Navigation className="size-3.5" />
              )}
              <span>
                {locating
                  ? t.fostersUI.locating
                  : userCoords
                    ? t.fostersUI.nearMeActive
                    : t.fostersUI.nearMe}
              </span>
            </button>
          </div>
        </div>

        {/* Collapsible secondary filters on mobile, always expanded on sm+ */}
        <div className={filtersOpen ? "space-y-3" : "hidden space-y-3 sm:block"}>
          <div className="flex flex-wrap gap-1.5 sm:hidden">
            {(["all", "dog", "cat"] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => {
                  setSpeciesFilter(sp);
                  setFocusedFosterId(null);
                  resetPagination();
                }}
                className={`min-h-10 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                  speciesFilter === sp
                    ? "border-emerald-600 bg-emerald-700 text-white dark:bg-emerald-600"
                    : "border-border bg-background/70 text-foreground hover:bg-muted"
                }`}
              >
                {sp === "all" ? t.fostersUI.allPets : sp === "dog" ? t.fostersUI.dogs : t.fostersUI.cats}
              </button>
            ))}

            <button
              type="button"
              aria-pressed={Boolean(userCoords)}
              disabled={locating}
              onClick={() => void toggleNearMe()}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors disabled:opacity-60 ${
                userCoords
                  ? "border-emerald-600 bg-emerald-700 text-white dark:bg-emerald-600"
                  : "border-border bg-background/70 text-foreground hover:bg-muted"
              }`}
            >
              {locating ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Navigation className="size-3.5" />
              )}
              <span>
                {locating
                  ? t.fostersUI.locating
                  : userCoords
                    ? t.fostersUI.nearMeActive
                    : t.fostersUI.nearMe}
              </span>
            </button>
          </div>

          {/* 8-Division Strip */}
          <div className="scrollbar-none scroll-strip-fade flex items-center gap-1.5 overflow-x-auto pb-1 pr-6">
            <button
              type="button"
              onClick={() => {
                setDivision("All");
                setFocusedFosterId(null);
                resetPagination();
              }}
              className={`min-h-10 shrink-0 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                division === "All"
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.fostersUI.allBd} ({FOSTER_STATS.total})
            </button>
            {FOSTER_DIVISIONS.map((div) => (
              <button
                key={div}
                type="button"
                onClick={() => {
                  setDivision(div);
                  setFocusedFosterId(null);
                  resetPagination();
                }}
                className={`min-h-10 shrink-0 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                  division === div
                    ? "bg-foreground text-background"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {div} ({FOSTER_STATS.divisionCounts[div] ?? 0})
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="hidden sm:inline">{t.fostersUI.subtitle}</span>
            <div className="ml-auto flex items-center gap-2">
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex min-h-9 items-center gap-1 rounded-full border border-border bg-muted px-2.5 text-[11px] font-semibold text-foreground hover:bg-muted/80"
                >
                  <X className="size-3" /> {t.fostersUI.clearFilters} ({activeFilterCount})
                </button>
              )}
              <span className="hidden font-semibold text-foreground sm:inline">
                {filtered.length}{" "}
                {filtered.length === 1 ? t.fostersUI.resultsSingle : t.fostersUI.resultsPlural}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Results — Vet-Style Info Cards or Interactive Map */}
      <div ref={mapSectionRef} className="scroll-mt-24">
        {filtered.length === 0 ? (
          <div className="glass-tile rounded-[28px] p-10 text-center">
            <Home className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">{t.fostersUI.noMatch}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 min-h-11 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
            >
              {t.fostersUI.clearFilters}
            </button>
          </div>
        ) : view === "map" ? (
          <FosterMap fosters={filtered} focusedFosterId={focusedFosterId} />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
              {visibleItems.map(({ foster, km }) => {
                const isFav = profile.favorites.includes(foster.id);
                const rev = PUBLISHED_REVIEWS.find((r) => r.fosterId === foster.id);
                const catMeta = CATEGORY_META[foster.category];

                return (
                  <article
                    key={foster.id}
                    className="glass-tile gpu-card cv-auto flex h-full min-w-0 flex-col justify-between rounded-[24px] p-3 sm:rounded-[28px] sm:p-5"
                  >
                    <div className="min-w-0">
                      {/* Top Metadata Row */}
                      <div className="flex items-start justify-between gap-1">
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="inline-flex items-center gap-0.5 rounded-full border border-border/80 bg-muted/80 px-2 py-0.5 text-[10px] font-semibold">
                            <MapPin className="size-2.5 text-emerald-600 dark:text-emerald-400" />
                            <span className="max-w-[70px] truncate sm:max-w-none">{foster.city}</span>
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${catMeta.badgeClass}`}
                          >
                            {catMeta.label}
                          </span>
                          {km !== null && (
                            <span className="inline-flex items-center rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-emerald-800 dark:text-emerald-300">
                              {formatDistance(km)}
                            </span>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-0.5">
                          <ShareButton
                            compact
                            title={`${foster.name} (${foster.city})`}
                            text={
                              foster.phone
                                ? `${foster.address} · Phone: ${foster.phone}`
                                : foster.address
                            }
                            url={foster.googleMapsUrl}
                            ariaLabel={`Share ${foster.name}`}
                          />
                          <button
                            type="button"
                            onClick={() => toggleFavorite(foster.id, foster.name)}
                            aria-label={
                              isFav
                                ? `Remove ${foster.name} from favorites`
                                : `Save ${foster.name} to favorites`
                            }
                            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border/70 bg-background/75 text-muted-foreground transition-colors hover:text-rose-500"
                          >
                            <Heart className={`size-3.5 ${isFav ? "fill-rose-500 text-rose-500" : ""}`} />
                          </button>
                        </div>
                      </div>

                      {/* Name */}
                      <h2 className="mt-2.5 line-clamp-2 font-display text-sm font-bold leading-snug sm:text-base">
                        {foster.name}
                      </h2>

                      {/* Rating / Verified Row */}
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {foster.averageRating !== null ? (
                          <span className="inline-flex items-center gap-0.5 rounded-lg border border-amber-200/70 bg-amber-50/90 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-300">
                            <Star className="size-2.5 fill-amber-500 text-amber-500" />
                            {foster.averageRating.toFixed(1)}
                            {foster.reviewCount > 0 ? (
                              <span className="font-normal opacity-75">({foster.reviewCount})</span>
                            ) : null}
                          </span>
                        ) : foster.verified ? (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-border/70 bg-muted/80 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                            <ShieldCheck className="size-2.5 text-emerald-600 dark:text-emerald-400" />
                            Verified
                          </span>
                        ) : null}

                        <span className="rounded-md border border-border/60 bg-muted/60 px-1.5 py-0.5 text-[10px] font-medium capitalize text-muted-foreground">
                          {foster.species.slice(0, 2).join(" & ")}
                        </span>
                      </div>

                      {/* Details List */}
                      <div className="mt-2.5 space-y-1.5 text-[11px] text-muted-foreground sm:text-xs">
                        <p className="flex items-start gap-1.5">
                          <MapPin className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/80" />
                          <span className="line-clamp-2 leading-snug">{foster.address}</span>
                        </p>

                        <p className="flex items-center gap-1.5">
                          <Clock className="size-3.5 shrink-0 text-muted-foreground/80" />
                          <span className="line-clamp-1">{foster.hours}</span>
                        </p>
                      </div>

                      <p className="mt-2 hidden line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:block">
                        {foster.description}
                      </p>

                      {rev && (
                        <p className="mt-2 hidden border-t border-border/60 pt-2 text-[11px] italic text-muted-foreground sm:line-clamp-2">
                          “{rev.comment}”
                        </p>
                      )}
                    </div>

                    {/* Bottom Contact & Map Bar (No Request Button) */}
                    <div className="mt-3 space-y-2 border-t border-border/60 pt-2.5 sm:mt-4 sm:pt-3">
                      {foster.phone ? (
                        <>
                          <div className="flex items-center justify-between gap-1 rounded-xl border border-border/70 bg-background/70 px-2 py-1 text-[11px] sm:px-2.5 sm:text-xs">
                            <span className="flex min-w-0 items-center gap-1 font-semibold tabular-nums text-foreground">
                              <Phone className="size-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                              <span className="truncate">{foster.phone}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => void copyPhone(foster.id, foster.phone!, foster.name)}
                              aria-label={`Copy phone number for ${foster.name}`}
                              className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:size-8"
                            >
                              {copiedId === foster.id ? (
                                <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy className="size-3.5" />
                              )}
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                            <a
                              href={`tel:${foster.phone.replace(/[^\d+]/g, "")}`}
                              className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl bg-emerald-700 px-2 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-800 sm:min-h-11 sm:text-xs dark:bg-emerald-600"
                            >
                              <Phone className="size-3" /> {t.fostersUI.call}
                            </a>
                            <a
                              href={foster.googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-border bg-background/85 px-2 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted sm:min-h-11 sm:text-xs"
                            >
                              <span className="sm:hidden">{t.vetsDirectory.mapView}</span>
                              <span className="hidden truncate sm:inline">{t.fostersUI.directions}</span>
                              <ExternalLink className="size-3 shrink-0" />
                            </a>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center justify-between gap-1 rounded-xl border border-border/60 bg-muted/50 px-2 py-1.5 text-[10px] font-medium text-muted-foreground sm:px-2.5 sm:text-[11px]">
                            <span className="truncate">
                              {foster.area}, {foster.division}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                            <button
                              type="button"
                              onClick={() => handlePinOnMap(foster.id)}
                              className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-emerald-600/30 bg-emerald-600/10 px-1.5 text-[11px] font-semibold text-emerald-800 transition-colors hover:bg-emerald-600/20 sm:min-h-11 sm:px-2 sm:text-xs dark:text-emerald-300"
                            >
                              <MapPin className="size-3 shrink-0" />
                              <span className="sm:hidden">Pin</span>
                              <span className="hidden truncate sm:inline">{t.fostersUI.pinMap}</span>
                            </button>
                            <a
                              href={foster.googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl bg-emerald-700 px-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-800 sm:min-h-11 sm:px-2 sm:text-xs dark:bg-emerald-600"
                            >
                              <span className="sm:hidden">{t.vetsDirectory.mapView}</span>
                              <span className="hidden truncate sm:inline">{t.fostersUI.directions}</span>
                              <ExternalLink className="size-3 shrink-0" />
                            </a>
                          </div>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {visibleCount < filtered.length && (
              <div className="flex justify-center pt-5">
                <button
                  type="button"
                  onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                  className="glass-tile inline-flex min-h-11 items-center justify-center rounded-full px-6 text-sm font-semibold text-foreground transition-[background-color,transform] duration-150 hover:bg-muted active:scale-[0.98]"
                >
                  {t.fostersUI.loadMore} ({filtered.length - visibleCount})
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
