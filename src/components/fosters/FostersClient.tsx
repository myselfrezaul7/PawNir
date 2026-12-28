"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Heart,
  Home,
  List,
  Map as MapIcon,
  MapPin,
  Phone,
  Search,
  Star,
} from "lucide-react";
import {
  GlassActionButton,
  GlassBadge,
  GlassButton,
  GlassTabs,
} from "@/components/liquid-glass";
import {
  GlassDialog,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { useAuth } from "@/contexts/AuthContext";
import {
  FOSTER_DIVISIONS,
  FOSTER_STATS,
  FOSTERS,
  type FosterCategory,
  type FosterHome,
} from "@/data/fosters";
import type { BangladeshDivision } from "@/data/vets";
import reviewsJson from "../../../data/reviews.json";

const FosterMap = dynamic(
  () => import("@/components/fosters/FosterMap").then((m) => m.FosterMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[400px] w-full items-center justify-center rounded-3xl border border-border bg-muted text-sm text-muted-foreground sm:h-[520px]">
        Loading Bangladesh shelter map…
      </div>
    ),
  },
);

const PUBLISHED_REVIEWS = reviewsJson.filter((r) => r.status === "published");
const PAGE_SIZE = 24;

type CategoryFilter = "all" | FosterCategory;
type DivFilter = "All" | BangladeshDivision;

export function FostersClient() {
  const { profile, toggleFavorite, addImpact } = useAuth();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [division, setDivision] = useState<DivFilter>("All");
  const [speciesFilter, setSpeciesFilter] = useState<"all" | "dog" | "cat">("all");
  const [view, setView] = useState<"list" | "map">("list");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Request modal
  const [selectedFoster, setSelectedFoster] = useState<FosterHome | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [requesterName, setRequesterName] = useState(() =>
    profile.displayName !== "Animal Friend" ? profile.displayName : "",
  );
  const [petSpecies, setPetSpecies] = useState<"dog" | "cat" | "other">("cat");
  const [duration, setDuration] = useState("1 week");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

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

  const handleInquiry = async () => {
    setFormError(null);
    if (!requesterName.trim() || notes.trim().length < 5) {
      setFormError("Enter your name and brief care notes (min 5 characters).");
      throw new Error("Validation failed");
    }
    await new Promise((r) => setTimeout(r, 300));
    addImpact(15, "foster");
    setSubmitted(true);
  };

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <div className="glass-tile space-y-4 rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-full overflow-x-auto pb-0.5 sm:overflow-visible">
            <GlassTabs<CategoryFilter>
              aria-label="Filter by shelter or foster type"
              value={category}
              onValueChange={(v) => {
                setCategory(v);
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
              onValueChange={setView}
              options={[
                { value: "list", label: "List", icon: <List className="size-3.5" /> },
                { value: "map", label: "Map", icon: <MapIcon className="size-3.5" /> },
              ]}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search shelters and foster homes</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                resetPagination();
              }}
              placeholder="Search name, district, or area (e.g. Uttara, Sylhet, Khulna)…"
              className="min-h-11 w-full rounded-xl border border-border bg-background/85 pl-10 pr-4 text-sm outline-none focus:border-emerald-600"
            />
          </label>
          <div className="flex gap-1.5">
            {(["all", "dog", "cat"] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => {
                  setSpeciesFilter(sp);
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
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setDivision("All");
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
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="glass-tile rounded-3xl p-10 text-center">
          <Home className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">No shelters or fosters match that filter.</p>
        </div>
      ) : view === "map" ? (
        <FosterMap fosters={filtered} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
            {visibleFosters.map((foster) => {
              const isFav = profile.favorites.includes(foster.id);
              const rev = PUBLISHED_REVIEWS.find((r) => r.fosterId === foster.id);
              const badgeColor =
                foster.category === "shelter"
                  ? "#e11d48"
                  : foster.category === "boarding"
                    ? "#d97706"
                    : "#10b981";
              const categoryLabel =
                foster.category === "shelter"
                  ? "Shelter"
                  : foster.category === "boarding"
                    ? "Boarding"
                    : "Foster";

              return (
                <article
                  key={foster.id}
                  className="glass-tile gpu-card cv-auto flex h-full min-w-0 flex-col justify-between rounded-2xl p-3 sm:rounded-3xl sm:p-5"
                >
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-1.5">
                      <GlassBadge dotColor={badgeColor} className="max-w-full truncate text-[10px]">
                        {categoryLabel}
                      </GlassBadge>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(foster.id, foster.name)}
                        aria-label={isFav ? `Remove ${foster.name} from favorites` : `Save ${foster.name} to favorites`}
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border/70 bg-background/70 text-muted-foreground transition-colors hover:text-rose-500"
                      >
                        <Heart className={`size-3.5 ${isFav ? "fill-rose-500 text-rose-500" : ""}`} />
                      </button>
                    </div>

                    <h2 className="mt-2.5 line-clamp-2 font-display text-sm font-bold leading-snug sm:text-base">
                      {foster.name}
                    </h2>

                    <p className="mt-1 flex items-start gap-1 text-[11px] text-muted-foreground sm:text-xs">
                      <MapPin className="mt-0.5 size-3 shrink-0" />
                      <span className="line-clamp-1">
                        {foster.area}, {foster.city}
                      </span>
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-1">
                      {foster.averageRating !== null && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300">
                          <Star className="size-2.5 fill-current" />
                          {foster.averageRating}
                          {foster.reviewCount > 0 ? ` (${foster.reviewCount})` : ""}
                        </span>
                      )}
                      <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium capitalize text-muted-foreground">
                        {foster.species.slice(0, 2).join(" & ")}
                      </span>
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

                  <div className="mt-3 space-y-1.5 border-t border-border/60 pt-2.5 sm:mt-4 sm:pt-3">
                    <div className="grid grid-cols-2 gap-1.5">
                      {foster.phone ? (
                        <a
                          href={`tel:${foster.phone.replace(/[^\d+]/g, "")}`}
                          className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl bg-emerald-700 px-2 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-800 sm:min-h-11 sm:text-xs"
                        >
                          <Phone className="size-3" /> Call
                        </a>
                      ) : (
                        <a
                          href={foster.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-border bg-background/80 px-2 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted sm:min-h-11 sm:text-xs"
                        >
                          <ExternalLink className="size-3" /> Maps
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFoster(foster);
                          setSubmitted(false);
                          setFormError(null);
                          setNotes("");
                        }}
                        className="inline-flex min-h-10 items-center justify-center rounded-xl border border-emerald-600/35 bg-emerald-600/10 px-2 text-[11px] font-semibold text-emerald-800 transition-colors hover:bg-emerald-600/20 sm:min-h-11 sm:text-xs dark:text-emerald-300"
                      >
                        Request
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {visibleCount < filtered.length && (
            <div className="flex justify-center pt-2">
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

      {/* Request Stay Modal */}
      <GlassDialog
        open={Boolean(selectedFoster)}
        onOpenChange={(open: boolean) => !open && setSelectedFoster(null)}
      >
        <GlassDialogContent className="max-w-md">
          <div className="space-y-1">
            <GlassDialogTitle>Stay / intake — {selectedFoster?.name}</GlassDialogTitle>
            <GlassDialogDescription>
              {selectedFoster?.address} · {selectedFoster?.hours}
            </GlassDialogDescription>
          </div>

          {submitted ? (
            <div className="space-y-4 py-4 text-center">
              <CheckCircle2 className="mx-auto size-10 text-emerald-500" />
              <p className="text-sm text-muted-foreground">
                Request logged (+15 impact pts). Call directly or open Google Maps to confirm space and vaccination requirements.
              </p>
              <div className="flex gap-2">
                {selectedFoster && (
                  <a
                    href={selectedFoster.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800"
                  >
                    Google Maps <ExternalLink className="size-3.5" />
                  </a>
                )}
                <GlassButton
                  type="button"
                  className="min-h-11 flex-1 justify-center"
                  onClick={() => setSelectedFoster(null)}
                >
                  Close
                </GlassButton>
              </div>
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Your Name</span>
                <input
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-sm"
                />
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block space-y-1 text-sm">
                  <span className="font-medium">Species</span>
                  <select
                    value={petSpecies}
                    onChange={(e) => setPetSpecies(e.target.value as "dog" | "cat" | "other")}
                    className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3 text-sm"
                  >
                    <option value="cat">Cat</option>
                    <option value="dog">Dog</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                <label className="block space-y-1 text-sm">
                  <span className="font-medium">Stay Duration</span>
                  <input
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="e.g. 5 days"
                    className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3 text-sm"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-sm">
                <span className="font-medium">Care / Vaccination Notes</span>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Age, vaccination card, medical care or isolation need…"
                  className="w-full rounded-xl border border-border bg-background/80 p-3 text-sm"
                />
              </label>

              {formError && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {formError}
                </p>
              )}

              <GlassActionButton
                onAction={handleInquiry}
                className="min-h-11 w-full justify-center"
              >
                Log Request
              </GlassActionButton>
            </div>
          )}
        </GlassDialogContent>
      </GlassDialog>
    </div>
  );
}
