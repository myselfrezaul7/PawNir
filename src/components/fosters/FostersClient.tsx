"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Home,
  MapPin,
  Search,
  Star,
} from "lucide-react";
import { GlassBadge, GlassButton } from "@/components/liquid-glass";
import {
  GlassDialog,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { FOSTERS, type FosterHome } from "@/data/fosters";
import reviewsJson from "../../../data/reviews.json";

interface PublishedReview {
  id: string;
  fosterId: string;
  authorName: string;
  rating: number;
  badge: string;
  comment: string;
}

const PUBLISHED_REVIEWS: PublishedReview[] = reviewsJson
  .filter((r) => r.status === "published")
  .map((r) => ({
    id: r.id,
    fosterId: r.fosterId,
    authorName: r.authorName,
    rating: Number(r.rating || 5),
    badge: r.badge,
    comment: r.comment,
  }));

export function FostersClient() {
  const [query, setQuery] = useState("");
  const [speciesFilter, setSpeciesFilter] = useState<"all" | "dog" | "cat">("all");
  const [selectedFoster, setSelectedFoster] = useState<FosterHome | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [requesterName, setRequesterName] = useState("");
  const [petSpecies, setPetSpecies] = useState<"dog" | "cat" | "other">("cat");
  const [duration, setDuration] = useState("1 week");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FOSTERS.filter((f) => {
      if (speciesFilter !== "all" && !f.species.some((s) => s.toLowerCase().includes(speciesFilter))) {
        return false;
      }
      if (q && !`${f.name} ${f.area} ${f.city} ${f.description}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [query, speciesFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!requesterName.trim() || notes.trim().length < 5) {
      setFormError("Please enter your name and brief foster care notes.");
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="space-y-8">
      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(["all", "dog", "cat"] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setSpeciesFilter(sp)}
              className={`min-h-10 rounded-full border px-4 text-sm font-medium capitalize transition-colors ${
                speciesFilter === sp
                  ? "border-emerald-600 bg-emerald-700 text-white dark:bg-emerald-600"
                  : "border-border bg-background/70 text-foreground hover:bg-muted"
              }`}
            >
              {sp === "all" ? "All Fosters" : `${sp}s`}
            </button>
          ))}
        </div>

        <label className="relative w-full sm:w-72">
          <span className="sr-only">Search foster homes</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by area or city..."
            className="min-h-11 w-full rounded-full border border-border bg-background/80 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          />
        </label>
      </div>

      {/* Cards */}
      <div className="grid gap-5 md:grid-cols-2">
        {filtered.map((foster) => {
          const reviews = PUBLISHED_REVIEWS.filter((r) => r.fosterId === foster.id);
          const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            foster.mapQuery || `${foster.name} ${foster.area} ${foster.city}`,
          )}`;

          return (
            <article
              key={foster.id}
              className="gpu-card cv-auto flex flex-col justify-between rounded-3xl border border-border/70 bg-card/80 p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold tracking-tight">{foster.name}</h2>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3.5" /> {foster.area}, {foster.city}
                    </p>
                  </div>
                  {foster.verified && (
                    <GlassBadge dotColor="#10b981" className="shrink-0 text-emerald-700 dark:text-emerald-300">
                      Verified
                    </GlassBadge>
                  )}
                </div>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{foster.description}</p>

                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1">
                    <Home className="size-3" /> {foster.capacity}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1">
                    <Clock className="size-3" /> {foster.hours}
                  </span>
                  {foster.species.map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-emerald-500/10 px-3 py-1 font-medium capitalize text-emerald-700 dark:text-emerald-300"
                    >
                      {s}
                    </span>
                  ))}
                  {foster.averageRating !== null && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 font-semibold text-amber-700 dark:text-amber-300">
                      <Star className="size-3 fill-current" /> {foster.averageRating} ({foster.reviewCount})
                    </span>
                  )}
                </div>

                {reviews.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-border/60 pt-4">
                    {reviews.slice(0, 1).map((rev) => (
                      <blockquote key={rev.id} className="text-xs leading-relaxed text-muted-foreground">
                        “{rev.comment}” — <span className="font-semibold text-foreground">{rev.authorName}</span>{" "}
                        <span className="opacity-75">({rev.badge})</span>
                      </blockquote>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <GlassButton
                  type="button"
                  material="tinted"
                  className="min-h-11 flex-1 justify-center bg-emerald-700 text-white hover:bg-emerald-800"
                  onClick={() => {
                    setSelectedFoster(foster);
                    setSubmitted(false);
                    setFormError(null);
                    setNotes("");
                  }}
                >
                  Request Foster Stay
                </GlassButton>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-border bg-background/70 px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  Directions <ExternalLink className="size-3.5" />
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {/* Request Modal */}
      <GlassDialog open={Boolean(selectedFoster)} onOpenChange={(open: boolean) => !open && setSelectedFoster(null)}>
        <GlassDialogContent className="max-w-md">
          <div className="space-y-1">
            <GlassDialogTitle>Foster request — {selectedFoster?.name}</GlassDialogTitle>
            <GlassDialogDescription>
              {selectedFoster?.area}, {selectedFoster?.city} · {selectedFoster?.capacity}
            </GlassDialogDescription>
          </div>

          {submitted ? (
            <div className="space-y-4 py-3 text-center">
              <CheckCircle2 className="mx-auto size-10 text-emerald-500" />
              <p className="text-sm text-muted-foreground">
                Your stay inquiry has been captured. Confirm vaccination and isolation requirements directly with the host before drop-off.
              </p>
              <GlassButton type="button" className="min-h-11 w-full justify-center" onClick={() => setSelectedFoster(null)}>
                Close
              </GlassButton>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5 pt-2">
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Your Name</span>
                <input
                  required
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-sm"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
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
                  <span className="font-medium">Estimated Stay</span>
                  <input
                    required
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="e.g., 5 days"
                    className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3 text-sm"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-sm">
                <span className="font-medium">Care, Medication or Isolation Notes</span>
                <textarea
                  required
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Vaccination status, post-surgery care, or temperament..."
                  className="w-full rounded-xl border border-border bg-background/80 p-3 text-sm"
                />
              </label>

              {formError && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {formError}
                </p>
              )}

              <GlassButton
                type="submit"
                material="tinted"
                className="min-h-11 w-full justify-center bg-emerald-700 text-white hover:bg-emerald-800"
              >
                Send Foster Inquiry
              </GlassButton>
            </form>
          )}
        </GlassDialogContent>
      </GlassDialog>
    </div>
  );
}
