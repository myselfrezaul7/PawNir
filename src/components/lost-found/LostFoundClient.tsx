"use client";

import { useMemo, useState } from "react";
import { Bell, CheckCircle2, MapPin, Plus, Search } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { toast } from "@/components/liquid-glass/glass-toast";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";
import { useAuth } from "@/contexts/AuthContext";
import { LOST_REPORTS, type LostFoundReport } from "@/data/lost-reports";

export function LostFoundClient() {
  const { localReports } = useAuth();
  const [reunitedIds, setReunitedIds] = useState<string[]>([]);
  const [extraSightings, setExtraSightings] = useState<Record<string, number>>({});
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "lost" | "found" | "injured">("all");
  const [speciesFilter, setSpeciesFilter] = useState<"all" | "dog" | "cat">("all");
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertArea, setAlertArea] = useState("");

  const reports = useMemo<LostFoundReport[]>(() => {
    const combined = [...localReports, ...LOST_REPORTS];
    return combined.map((r) => ({
      ...r,
      status: reunitedIds.includes(r.id) ? "reunited" : r.status,
      sightingsCount: r.sightingsCount + (extraSightings[r.id] ?? 0),
    }));
  }, [localReports, reunitedIds, extraSightings]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter((r) => {
      if (typeFilter !== "all" && r.type !== typeFilter) return false;
      if (speciesFilter !== "all" && r.species !== speciesFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.area.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      );
    });
  }, [reports, query, typeFilter, speciesFilter]);

  const markReunited = (id: string) => {
    setReunitedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    toast.success("Marked as reunited", {
      description: "Thank you for updating the community!",
    });
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="glass-tile space-y-3 rounded-3xl p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search area or pet (e.g. Dhanmondi, Uttara, Mirpur)…"
              aria-label="Search lost and found reports"
              className="min-h-11 w-full rounded-xl border border-border bg-background/85 pl-10 pr-4 text-sm outline-none focus:border-emerald-600"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <GlassButton onClick={() => setAlertOpen(true)} className="min-h-11 justify-center">
              <Bell className="size-4" /> Alerts
            </GlassButton>
            <GlassLinkButton
              href="/report"
              material="tinted"
              className="min-h-11 justify-center bg-rose-600 text-white hover:bg-rose-700"
            >
              <Plus className="size-4" /> Report SOS
            </GlassLinkButton>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", "lost", "found", "injured"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`min-h-9 rounded-full px-3 text-xs font-semibold capitalize transition-colors ${
                typeFilter === t
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {t === "all" ? "All" : t}
            </button>
          ))}
          <span className="mx-0.5 h-4 w-px bg-border" aria-hidden="true" />
          {(["all", "dog", "cat"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeciesFilter(s)}
              className={`min-h-9 rounded-full px-3 text-xs font-semibold capitalize transition-colors ${
                speciesFilter === s
                  ? "bg-emerald-700 text-white dark:bg-emerald-600"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {s === "all" ? "All Pets" : `${s}s`}
            </button>
          ))}
        </div>
      </div>

      {/* Reports Grid — 2 columns side by side on mobile */}
      {filtered.length === 0 ? (
        <div className="glass-tile rounded-3xl p-10 text-center">
          <MapPin className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">No reports match your filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
          {filtered.map((report) => {
            const isReunited = report.status === "reunited";
            return (
              <article
                key={report.id}
                className="glass-tile gpu-card flex h-full min-w-0 flex-col justify-between rounded-2xl p-3 sm:rounded-3xl sm:p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                          isReunited
                            ? "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300"
                            : "bg-rose-600/15 text-rose-700 dark:text-rose-300"
                        }`}
                      >
                        {isReunited ? "Reunited" : report.type}
                      </span>
                      <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium capitalize text-muted-foreground">
                        {report.species}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3.5" /> {report.area}, {report.city}
                    </span>
                  </div>

                  <h2 className="mt-3 font-display text-lg font-bold leading-snug">
                    {report.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {report.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs">
                  <span className="text-muted-foreground">
                    {report.sightingsCount} sighting{report.sightingsCount === 1 ? "" : "s"}
                  </span>
                  {isReunited ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="size-3.5" /> Safe
                    </span>
                  ) : (
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setExtraSightings((prev) => ({
                            ...prev,
                            [report.id]: (prev[report.id] ?? 0) + 1,
                          }));
                          toast.success("Sighting logged");
                        }}
                        className="font-semibold text-muted-foreground hover:text-foreground"
                      >
                        +1 Sighting
                      </button>
                      <button
                        type="button"
                        onClick={() => markReunited(report.id)}
                        className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                      >
                        Reunited
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Area Alert Subscription Dialog */}
      <GlassDialog open={alertOpen} onOpenChange={setAlertOpen}>
        <GlassDialogContent className="max-w-sm">
          <GlassDialogTitle>Nearby Area Alerts</GlassDialogTitle>
          <GlassDialogDescription>
            Receive alerts when a lost or injured pet is reported near your neighborhood.
          </GlassDialogDescription>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!alertArea.trim()) return;
              try {
                window.localStorage.setItem("pawnir_alert_area", alertArea.trim());
              } catch {
                // Ignore storage errors
              }
              setAlertOpen(false);
              toast.success(`Alerts enabled for ${alertArea.trim()}`, {
                description: "Saved locally. Sign-in push sync is coming soon.",
              });
            }}
            className="mt-3 space-y-3"
          >
            <input
              required
              value={alertArea}
              onChange={(e) => setAlertArea(e.target.value)}
              placeholder="Neighborhood (e.g. Dhanmondi 10, Uttara)"
              className="min-h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none focus:border-emerald-600"
            />
            <GlassButton
              type="submit"
              material="tinted"
              className="min-h-11 w-full justify-center bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600"
            >
              Enable Area Alerts
            </GlassButton>
          </form>
          <GlassDialogFooter>
            <GlassDialogClose className="w-full">Close</GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </div>
  );
}
