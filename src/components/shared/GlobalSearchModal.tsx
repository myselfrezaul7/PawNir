"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Droplets, HeartHandshake, Home, Stethoscope, X } from "lucide-react";
import { GlassSearch, type GlassSearchItem, type GlassSearchLayer } from "@/components/liquid-glass/glass-search";
import { useLanguage } from "@/contexts/LanguageContext";
import type { SearchCategory, SearchEntry } from "@/lib/search-index";

const OPEN_SEARCH_EVENT = "pawnir:open-search";

export function openGlobalSearch() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_SEARCH_EVENT));
  }
}

let indexModulePromise: Promise<typeof import("@/lib/search-index")> | null = null;

function loadSearchModule() {
  if (!indexModulePromise) {
    indexModulePromise = import("@/lib/search-index");
  }
  return indexModulePromise;
}

function scoreAndFilter(
  entries: SearchEntry[],
  category: SearchCategory,
  query: string,
  normalizeText: (value: string) => string,
  maxItems: number,
): GlassSearchItem[] {
  const pool = entries.filter((entry) => entry.category === category);
  const normalized = normalizeText(query);

  if (!normalized) {
    return pool.slice(0, Math.min(8, maxItems)).map((entry) => ({
      value: entry.href,
      label: entry.label,
      description: `${entry.description} · ${entry.meta}`,
      keywords: [entry.meta, entry.description],
    }));
  }

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const ranked: Array<{ entry: SearchEntry; score: number }> = [];

  for (const entry of pool) {
    let matched = true;
    for (const token of tokens) {
      if (!entry.searchable.includes(token)) {
        matched = false;
        break;
      }
    }
    if (!matched) continue;

    let score = 1;
    if (entry.labelNormalized.startsWith(normalized)) {
      score = 100;
    } else if (entry.labelNormalized.includes(normalized)) {
      score = 60;
    } else if (entry.searchable.startsWith(normalized)) {
      score = 40;
    } else if (entry.searchable.includes(normalized)) {
      score = 20;
    }
    ranked.push({ entry, score });
  }

  ranked.sort((a, b) => b.score - a.score || a.entry.label.localeCompare(b.entry.label));

  return ranked.slice(0, maxItems).map(({ entry }) => ({
    value: entry.href,
    label: entry.label,
    description: `${entry.description} · ${entry.meta}`,
    keywords: [entry.meta, entry.description],
  }));
}

export function GlobalSearchModal() {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useLanguage();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const dialogRef = useRef<HTMLDivElement>(null);

  const closeModal = useCallback(() => {
    setOpenPath(null);
  }, []);

  useEffect(() => {
    const onOpenEvent = () => {
      void loadSearchModule();
      setOpenPath(pathname);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        void loadSearchModule();
        setOpenPath((prev) => (prev === pathname ? null : pathname));
      } else if (event.key === "Escape" && open) {
        const input = dialogRef.current?.querySelector("input");
        if (!input || !input.value) {
          event.preventDefault();
          setOpenPath(null);
        }
      }
    };

    window.addEventListener(OPEN_SEARCH_EVENT, onOpenEvent);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener(OPEN_SEARCH_EVENT, onOpenEvent);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, pathname]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = window.requestAnimationFrame(() => {
      const input = dialogRef.current?.querySelector<HTMLInputElement>("input");
      input?.focus();
    });
    return () => {
      document.body.style.overflow = prevOverflow;
      window.cancelAnimationFrame(raf);
    };
  }, [open]);

  const layers = useMemo<GlassSearchLayer[]>(() => {
    const makeSearcher = (category: SearchCategory, maxItems: number) => async (query: string, signal: AbortSignal) => {
      const mod = await loadSearchModule();
      if (signal.aborted) return [];
      const entries = mod.getSearchIndex();
      return scoreAndFilter(entries, category, query, mod.normalizeText, maxItems);
    };

    return [
      {
        value: "vets",
        label: t.search.vets,
        icon: <Stethoscope className="size-4" />,
        search: makeSearcher("vets", 10),
      },
      {
        value: "fosters",
        label: t.search.shelters,
        icon: <Home className="size-4" />,
        search: makeSearcher("fosters", 8),
      },
      {
        value: "adopt",
        label: t.search.adopt,
        icon: <HeartHandshake className="size-4" />,
        search: makeSearcher("adopt", 8),
      },
      {
        value: "donors",
        label: t.search.donors,
        icon: <Droplets className="size-4" />,
        search: makeSearcher("donors", 8),
      },
      {
        value: "guides",
        label: t.search.guides,
        icon: <BookOpen className="size-4" />,
        search: makeSearcher("guides", 6),
      },
    ];
  }, [t.search.adopt, t.search.donors, t.search.guides, t.search.shelters, t.search.vets]);

  if (!open) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={t.hero.searchLabel}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
      className="fixed inset-0 z-[70] flex items-start justify-center bg-[#faf9f6]/62 px-4 pt-[11vh] backdrop-blur-md dark:bg-black/62 sm:pt-[14vh]"
    >
      <div className="relative flex w-full max-w-xl flex-col gap-3">
        <div className="flex items-center justify-between gap-3 px-1">
          <p className="text-[11px] font-medium text-neutral-700 dark:text-zinc-300">
            {t.dashboardUI.searchEscHint}
          </p>
          <button
            type="button"
            onClick={closeModal}
            aria-label={t.dashboardUI.searchClose}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white/85 text-neutral-900 shadow-sm backdrop-blur-md transition-colors hover:bg-white dark:border-white/15 dark:bg-zinc-900/85 dark:text-white dark:hover:bg-zinc-800"
          >
            <X className="size-4" />
          </button>
        </div>

        <GlassSearch
          arrive
          tempo="quick"
          surface="liquid"
          tint={0.88}
          layersAfter={350}
          limit={24}
          label={t.hero.searchLabel}
          placeholder={t.search.placeholder}
          layers={layers}
          empty={
            <div className="px-4 py-6 text-center text-xs text-neutral-600 dark:text-neutral-300">
              <p className="font-semibold text-neutral-900 dark:text-white">
                {t.search.noMatches.replace(/:$/, "")}
              </p>
              <p className="mt-1">{t.search.noMatchesHint}</p>
            </div>
          }
          onAction={(item) => {
            closeModal();
            router.push(item.value);
          }}
          className="w-full"
        />
      </div>
    </div>
  );
}
