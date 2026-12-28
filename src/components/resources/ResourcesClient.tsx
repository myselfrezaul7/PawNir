"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import { GlassBadge } from "@/components/liquid-glass";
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

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((res) => (
          <Link
            key={res.slug}
            href={`/resources/${res.slug}`}
            className="gpu-card group flex flex-col justify-between rounded-3xl border border-border/70 bg-card/80 p-6"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <GlassBadge>{res.category}</GlassBadge>
                <span className="text-xs text-muted-foreground">{res.readTime}</span>
              </div>
              <h2 className="mt-4 font-display text-xl font-bold tracking-tight group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                {res.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{res.summary}</p>
            </div>
            <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              <BookOpen className="size-4" /> Read guide
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
