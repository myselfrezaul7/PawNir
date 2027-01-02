"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, Search, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { GUIDE_DETAILS } from "@/data/guide-content";
import { CARE_RESOURCES } from "@/data/resources";

function formatSource(source: string): string {
  if (source === "kuttawaala") return "Kuttawaala";
  if (source === "catwaala") return "Catwaala";
  return "PawNir";
}

export function ResourcesClient() {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [species, setSpecies] = useState<"all" | "dog" | "cat">("all");
  const [category, setCategory] = useState<"all" | "Guide" | "Nutrition" | "Directory">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CARE_RESOURCES.filter((item) => {
      if (species !== "all" && item.species !== "all" && item.species !== species) return false;
      if (category !== "all" && item.category !== category) return false;
      if (!q) return true;
      const detail = GUIDE_DETAILS[item.slug];
      const haystack = [
        item.title,
        item.summary,
        item.category,
        item.species,
        item.legacySource,
        detail?.intro ?? "",
        ...(detail?.takeaways ?? []),
        ...(detail?.checklist?.map((c) => `${c.text} ${c.tip ?? ""}`) ?? []),
        ...(detail?.toxicity?.map((row) => `${row.item} ${row.note}`) ?? []),
        ...(detail?.timeline?.map((row) => `${row.age} ${row.vaccine} ${row.note}`) ?? []),
        detail?.localTip ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, species, category]);

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="glass-tile space-y-3 rounded-[24px] p-3.5 sm:rounded-[28px] sm:p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            name="guide-search"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.resourcesUI.searchPlaceholder}
            aria-label="Search care guides"
            className="min-h-11 w-full rounded-xl border border-border bg-background/85 pl-10 pr-10 text-base outline-none transition-[border-color,box-shadow] focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 sm:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t.resourcesUI.clearSearch}
              className="absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {(["all", "dog", "cat"] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                aria-pressed={species === sp}
                onClick={() => setSpecies(sp)}
                className={`min-h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                  species === sp
                    ? "border-emerald-600 bg-emerald-700 text-white dark:bg-emerald-600"
                    : "border-border bg-background/70 text-foreground hover:bg-muted"
                }`}
              >
                {sp === "all"
                  ? t.resourcesUI.allPaws
                  : sp === "dog"
                    ? t.resourcesUI.dogs
                    : t.resourcesUI.cats}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["all", "Guide", "Nutrition", "Directory"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                onClick={() => setCategory(cat)}
                className={`min-h-9 rounded-full border px-3 text-xs font-semibold transition-colors ${
                  category === cat
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background/70 text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat === "all" ? t.resourcesUI.allTopics : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-tile rounded-[24px] p-8 text-center sm:rounded-[28px]">
          <BookOpen className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">{t.resourcesUI.noMatch}</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSpecies("all");
              setCategory("all");
            }}
            className="mt-2 min-h-11 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            {t.resourcesUI.clearSearch}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
          {filtered.map((res) => (
            <Link
              key={res.slug}
              href={`/guides/${res.slug}`}
              className="glass-tile gpu-card group flex flex-col justify-between rounded-[24px] p-3.5 sm:rounded-[28px] sm:p-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="inline-flex items-center rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:text-emerald-300">
                    {res.category}
                  </span>
                  <span className="text-[10px] text-muted-foreground sm:text-xs">{res.readTime}</span>
                </div>
                <h2 className="mt-3 font-display text-sm font-bold leading-snug tracking-tight group-hover:text-emerald-700 sm:mt-4 sm:text-xl dark:group-hover:text-emerald-400">
                  {res.title}
                </h2>
                <p className="mt-1.5 line-clamp-3 text-[11px] leading-relaxed text-muted-foreground sm:mt-2 sm:text-sm">
                  {res.summary}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/50 pt-3">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 sm:gap-1.5 sm:text-sm dark:text-emerald-400">
                  <BookOpen className="size-3.5 sm:size-4" /> {t.resourcesUI.read}
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5 sm:size-4" />
                </span>
                <span className="hidden text-[11px] font-medium text-muted-foreground sm:inline">
                  {formatSource(res.legacySource)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

