"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import { CARE_RESOURCES } from "@/data/resources";

export function ResourcesClient() {
  const [species, setSpecies] = useState<"all" | "dog" | "cat">("all");
  const [category, setCategory] = useState<"all" | "Guide" | "Nutrition" | "Directory">("all");

  const filtered = useMemo(() => {
    return CARE_RESOURCES.filter((item) => {
      if (species !== "all" && item.species !== "all" && item.species !== species) return false;
      if (category !== "all" && item.category !== category) return false;
      return true;
    });
  }, [species, category]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(["all", "dog", "cat"] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setSpecies(sp)}
              className={`min-h-10 rounded-full border px-4 text-sm font-medium capitalize transition-colors ${
                species === sp
                  ? "border-emerald-600 bg-emerald-700 text-white dark:bg-emerald-600"
                  : "border-border bg-background/70 text-foreground hover:bg-muted"
              }`}
            >
              {sp === "all" ? "All Paws" : `${sp}s`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {(["all", "Guide", "Nutrition", "Directory"] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                category === cat
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background/70 text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat === "all" ? "All Topics" : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
        {filtered.map((res) => (
          <Link
            key={res.slug}
            href={`/guides/${res.slug}`}
            className="glass-tile gpu-card group flex flex-col justify-between rounded-2xl p-3.5 sm:rounded-3xl sm:p-6"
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
            <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 sm:mt-5 sm:gap-1.5 sm:text-sm dark:text-emerald-400">
              <BookOpen className="size-3.5 sm:size-4" /> Read
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5 sm:size-4" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
