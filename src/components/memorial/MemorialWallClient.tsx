"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { Flame, Plus, Sparkles } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass";
import {
  GlassDialog,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { MEMORIAL_SEEDS, type MemorialTribute } from "@/data/community";

const LanternCanvas = dynamic(
  () => import("@/components/memorial/LanternCanvas").then((mod) => mod.LanternCanvas),
  { ssr: false },
);

const TRIBUTES_KEY = "pawnir_memorial_tributes_v1";
const LANTERN_KEY = "pawnir_lantern_count_v1";
const BASE_LANTERNS = 148;

function loadTributes(): MemorialTribute[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(TRIBUTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadLanterns(): number {
  if (typeof window === "undefined") return BASE_LANTERNS;
  try {
    const raw = Number(window.localStorage.getItem(LANTERN_KEY));
    return Number.isFinite(raw) && raw >= BASE_LANTERNS ? raw : BASE_LANTERNS;
  } catch {
    return BASE_LANTERNS;
  }
}

export function MemorialWallClient() {
  const [speciesFilter, setSpeciesFilter] = useState<"all" | "dog" | "cat">("all");
  const [localTributes, setLocalTributes] = useState<MemorialTribute[]>(() => loadTributes());
  const [lanternCount, setLanternCount] = useState<number>(() => loadLanterns());
  const [litNow, setLitNow] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [petName, setPetName] = useState("");
  const [species, setSpecies] = useState<"dog" | "cat">("dog");
  const [years, setYears] = useState("");
  const [message, setMessage] = useState("");

  const allTributes = useMemo(() => [...localTributes, ...MEMORIAL_SEEDS], [localTributes]);
  const filtered = useMemo(
    () => allTributes.filter((t) => speciesFilter === "all" || t.species === speciesFilter),
    [allTributes, speciesFilter],
  );

  const handleLightLantern = () => {
    const next = lanternCount + 1;
    setLanternCount(next);
    setLitNow(true);
    try {
      window.localStorage.setItem(LANTERN_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleAddTribute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!petName.trim() || message.trim().length < 5) {
      return;
    }
    const created: MemorialTribute = {
      id: `mem-local-${Date.now().toString(36)}`,
      petName: petName.trim().slice(0, 60),
      species,
      years: years.trim().slice(0, 40) || "Forever Loved",
      message: message.trim().slice(0, 600),
      legacySource: "pawnir",
    };
    const next = [created, ...localTributes];
    setLocalTributes(next);
    try {
      window.localStorage.setItem(TRIBUTES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    setPetName("");
    setYears("");
    setMessage("");
    setModalOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Ambient Lantern Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-amber-500/20 bg-zinc-950 px-6 py-12 text-center text-zinc-100 sm:py-16">
        <LanternCanvas count={20} />
        <div className="relative z-10 mx-auto max-w-xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-xs font-semibold text-amber-200">
            <Sparkles className="size-3.5" />
            <span>{lanternCount} sky lanterns glowing</span>
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
            Every life remembered softly
          </h2>
          <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
            Light a gentle lantern for a beloved dog or cat who crossed the Rainbow Bridge — street guardians and cherished family companions alike.
          </p>
          <div className="flex flex-col justify-center gap-3 pt-1 sm:flex-row">
            <GlassButton
              type="button"
              material="tinted"
              className="min-h-11 justify-center bg-amber-500 px-6 text-zinc-950 hover:bg-amber-400"
              onClick={handleLightLantern}
            >
              <Flame className="size-4" />
              {litNow ? "Light Another Lantern" : "Light a Sky Lantern"}
            </GlassButton>
            <GlassButton
              type="button"
              className="min-h-11 justify-center border-white/20 text-white"
              onClick={() => setModalOpen(true)}
            >
              <Plus className="size-4" /> Leave a Tribute
            </GlassButton>
          </div>
        </div>
      </section>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(["all", "dog", "cat"] as const).map((sp) => (
          <button
            key={sp}
            type="button"
            onClick={() => setSpeciesFilter(sp)}
            className={`min-h-10 rounded-full border px-4 text-sm font-medium capitalize transition-colors ${
              speciesFilter === sp
                ? "border-amber-500 bg-amber-600 text-white"
                : "border-border bg-background/70 text-foreground hover:bg-muted"
            }`}
          >
            {sp === "all" ? "All Tributes" : `${sp}s`}
          </button>
        ))}
      </div>

      {/* Tribute Grid — 2 columns side-by-side on mobile */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
        {filtered.map((t) => (
          <article
            key={t.id}
            className="glass-tile gpu-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-6"
          >
            <div className="flex flex-col items-start justify-between gap-1.5 sm:flex-row">
              <div>
                <h3 className="font-display text-sm font-bold sm:text-lg">{t.petName}</h3>
                <p className="text-[11px] text-muted-foreground sm:text-xs">{t.years}</p>
              </div>
              <span className="inline-flex shrink-0 items-center rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-semibold capitalize text-amber-800 dark:text-amber-300">
                {t.species}
              </span>
            </div>
            <p className="mt-2.5 line-clamp-4 text-xs leading-relaxed text-muted-foreground sm:mt-4 sm:text-sm">
              “{t.message}”
            </p>
          </article>
        ))}
      </div>

      {/* Add Tribute Dialog */}
      <GlassDialog open={modalOpen} onOpenChange={setModalOpen}>
        <GlassDialogContent className="max-w-md">
          <div className="space-y-1">
            <GlassDialogTitle>Leave a Rainbow Bridge Tribute</GlassDialogTitle>
            <GlassDialogDescription>
              Honor a cherished companion or neighborhood guardian. Stored locally in your browser.
            </GlassDialogDescription>
          </div>

          <form onSubmit={handleAddTribute} className="space-y-3.5 pt-2">
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Pet&apos;s Name</span>
              <input
                required
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-sm"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Species</span>
                <select
                  value={species}
                  onChange={(e) => setSpecies(e.target.value === "cat" ? "cat" : "dog")}
                  className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3 text-sm"
                >
                  <option value="dog">Dog</option>
                  <option value="cat">Cat</option>
                </select>
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Years (optional)</span>
                <input
                  value={years}
                  onChange={(e) => setYears(e.target.value)}
                  placeholder="e.g., 2019–2026"
                  className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3 text-sm"
                />
              </label>
            </div>

            <label className="block space-y-1 text-sm">
              <span className="font-medium">Tribute Message</span>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share a favorite memory..."
                className="w-full rounded-xl border border-border bg-background/80 p-3 text-sm"
              />
            </label>

            <GlassButton
              type="submit"
              material="tinted"
              className="min-h-11 w-full justify-center bg-amber-500 text-zinc-950 hover:bg-amber-400"
            >
              Publish Tribute
            </GlassButton>
          </form>
        </GlassDialogContent>
      </GlassDialog>
    </div>
  );
}
