"use client";

import dynamic from "next/dynamic";
import { useMemo, useRef, useState } from "react";
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Heart,
  Home,
  List,
  Map as MapIcon,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Star,
} from "lucide-react";
import { GlassButton, GlassTabs } from "@/components/liquid-glass";
import { toast } from "@/components/liquid-glass/glass-toast";
import { useAuth } from "@/contexts/AuthContext";
import {
  FOSTER_DIVISIONS,
  FOSTER_STATS,
  FOSTERS,
  type FosterCategory,
} from "@/data/fosters";
import type { BangladeshDivision } from "@/data/vets";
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
const PAGE_SIZE = 24;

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

export function FostersClient() {
  const { profile, toggleFavorite } = useAuth();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [division, setDivision] = useState<DivFilter>("All");
  const [speciesFilter, setSpeciesFilter] = useState<"all" | "dog" | "cat">("all");
  const [view, setView] = useState<"list" | "map">("list");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [focusedFosterId, setFocusedFosterId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const mapSectionRef = useRef<HTMLDivElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FOSTERS.filter((f) => {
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
    });
  }, [query, category, division, speciesFilter]);

  const visibleFosters = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);

  const resetPagination = () => setVisibleCount(PAGE_SIZE);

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
    <div className="space-y-5 sm:space-y-6">
      {/* Control Panel */}
      <div className="glass-tile space-y-3.5 rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-full overflow-x-auto pb-0.5 sm:overflow-visible">
            <GlassTabs<CategoryFilter>
              aria-label="Filter by shelter or foster type"
              value={category}
              onValueChange={(v) => {
                setCategory(v);
                setFocusedFosterId(null);
                resetPagination();
              }}
              options={[
                { value: "all", label: `All (${FOSTER_STATS.total})` },
                { value: "shelter", label: `Shelters (${FOSTER_STATS.sheltersCount})` },
                { value: "foster", label: "Fosters" },
                { value: "boarding", label: "Boarding" },
              ]}
            />
          </div>

          <div className="flex items-center gap-2">
            <GlassTabs<"list" | "map">
              aria-label="Toggle list or map view"
              value={view}
              onValueChange={(next) => {
                setView(next);
                if (next === "list") setFocusedFosterId(null);
              }}
              options={[
                { value: "list", label: "List", icon: <List className="size-3.5" /> },
                { value: "map", label: "Map", icon: <MapIcon className="size-3.5" /> },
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
              placeholder="Search name, district, or area (e.g. Uttara, Sylhet, Khulna)…"
              className="min-h-11 w-full rounded-xl border border-border bg-background/85 pl-10 pr-4 text-base outline-none transition-[border-color,box-shadow] focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 sm:text-sm"
            />
          </label>
          <div className="flex gap-1.5">
            {(["all", "dog", "cat"] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => {
                  setSpeciesFilter(sp);
                  setFocusedFosterId(null);
                  resetPagination();
                }}
                className={`min-h-11 rounded-xl border px-3.5 text-xs font-semibold capitalize transition-colors ${
                  speciesFilter === sp
                    ? "border-emerald-600 bg-emerald-700 text-white dark:bg-emerald-600"
                    : "border-border bg-background/70 text-foreground hover:bg-muted"
                }`}
              >
                {sp === "all" ? "All Pets" : `${sp}s`}
              </button>
            ))}
          </div>
        </div>

        {/* 8-Division Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setDivision("All");
              setFocusedFosterId(null);
              resetPagination();
            }}
            className={`min-h-9 shrink-0 rounded-full px-3 text-xs font-semibold transition-colors ${
              division === "All"
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            All BD ({FOSTER_STATS.total})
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
              className={`min-h-9 shrink-0 rounded-full px-3 text-xs font-semibold transition-colors ${
                division === div
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {div} ({FOSTER_STATS.divisionCounts[div] ?? 0})
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Showing shelters &amp; fosters with map coordinates and directions</span>
          <span className="font-semibold text-foreground">
            {filtered.length} result{filtered.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      {/* Results — Vet-Style Info Cards or Interactive Map */}
      <div ref={mapSectionRef} className="scroll-mt-24">
        {filtered.length === 0 ? (
          <div className="glass-tile rounded-3xl p-10 text-center">
            <Home className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">No shelters or fosters match that filter.</p>
          </div>
        ) : view === "map" ? (
          <FosterMap fosters={filtered} focusedFosterId={focusedFosterId} />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
              {visibleFosters.map((foster) => {
                const isFav = profile.favorites.includes(foster.id);
                const rev = PUBLISHED_REVIEWS.find((r) => r.fosterId === foster.id);
                const catMeta = CATEGORY_META[foster.category];

                return (
                  <article
                    key={foster.id}
                    className="glass-tile gpu-card cv-auto flex h-full min-w-0 flex-col justify-between rounded-2xl p-3 sm:rounded-3xl sm:p-5"
                  >
                    <div className="min-w-0">
                      {/* Top Metadata Row (Matches VetCard) */}
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="inline-flex items-center gap-0.5 rounded-full border border-border/80 bg-muted/80 px-2 py-0.5 text-[10px] font-semibold">
                            <MapPin className="size-2.5 text-emerald-600 dark:text-emerald-400" />
                            <span className="max-w-[74px] truncate sm:max-w-none">{foster.city}</span>
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${catMeta.badgeClass}`}
                          >
                            {catMeta.label}
                          </span>
                        </div>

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

                      {/* Details List (Matches VetCard) */}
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

                      {/* Capacity / Description */}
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
                          <div className="flex items-center justify-between gap-1 rounded-xl border border-border/70 bg-background/70 px-2 py-1.5 text-[11px] sm:px-2.5 sm:text-xs">
                            <span className="flex min-w-0 items-center gap-1.5 font-semibold text-foreground">
                              <Phone className="size-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                              <span className="truncate">{foster.phone}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => void copyPhone(foster.id, foster.phone!, foster.name)}
                              aria-label={`Copy phone number for ${foster.name}`}
                              className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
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
                              <Phone className="size-3" /> Call
                            </a>
                            <a
                              href={foster.googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-border bg-background/85 px-2 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted sm:min-h-11 sm:text-xs"
                            >
                              Directions <ExternalLink className="size-3" />
                            </a>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center justify-between gap-1 rounded-xl border border-border/60 bg-muted/50 px-2 py-1.5 text-[10px] font-medium text-muted-foreground sm:px-2.5 sm:text-[11px]">
                            <span className="truncate">
                              {foster.area}, {foster.division}
                            </span>
                            <span className="shrink-0">Map listed</span>
                          </div>

                          <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                            <button
                              type="button"
                              onClick={() => handlePinOnMap(foster.id)}
                              className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-emerald-600/30 bg-emerald-600/10 px-1.5 text-[11px] font-semibold text-emerald-800 transition-colors hover:bg-emerald-600/20 sm:min-h-11 sm:px-2 sm:text-xs dark:text-emerald-300"
                            >
                              <MapPin className="size-3 shrink-0" />
                              <span className="truncate">Pin Map</span>
                            </button>
                            <a
                              href={foster.googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl bg-emerald-700 px-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-800 sm:min-h-11 sm:px-2 sm:text-xs dark:bg-emerald-600"
                            >
                              <span className="truncate">Directions</span>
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
                <GlassButton
                  type="button"
                  onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                  className="min-h-11 px-6"
                >
                  Load more ({filtered.length - visibleCount} remaining)
                </GlassButton>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
