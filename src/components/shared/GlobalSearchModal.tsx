"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Compass, Droplets, HeartHandshake, Home, Stethoscope, X } from "lucide-react";
import {
  GlassSearch,
  type GlassSearchItem,
  type GlassSearchLayer,
} from "@/components/liquid-glass/glass-search";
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
    indexModulePromise = import("@/lib/search-index").catch((err) => {
      // Never cache a failed chunk fetch forever (e.g., transient mobile network drop)
      indexModulePromise = null;
      throw err;
    });
  }
  return indexModulePromise;
}

function toLayerItems(entries: SearchEntry[], category: SearchCategory): GlassSearchItem[] {
  return entries
    .filter((entry) => entry.category === category)
    .map((entry) => ({
      value: entry.href,
      label: entry.label,
      description: `${entry.description} · ${entry.meta}`,
      keywords: [entry.searchable, ...entry.keywords],
    }));
}

export function GlobalSearchModal() {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useLanguage();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [query, setQuery] = useState("");
  const open = openPath === pathname;
  const dialogRef = useRef<HTMLDivElement>(null);

  const ensureEntries = useCallback(() => {
    setLoadFailed(false);
    void loadSearchModule()
      .then((mod) => {
        setEntries((prev) => prev ?? mod.getSearchIndex());
      })
      .catch(() => {
        setLoadFailed(true);
      });
  }, []);

  const closeModal = useCallback(() => {
    setOpenPath(null);
    setQuery("");
  }, []);

  useEffect(() => {
    const onOpenEvent = () => {
      ensureEntries();
      setQuery("");
      setOpenPath(pathname);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        ensureEntries();
        setQuery("");
        setOpenPath((prev) => (prev === pathname ? null : pathname));
      } else if (event.key === "Escape" && open) {
        const input = dialogRef.current?.querySelector("input");
        if (!input || !input.value) {
          event.preventDefault();
          closeModal();
        }
      }
    };

    window.addEventListener(OPEN_SEARCH_EVENT, onOpenEvent);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener(OPEN_SEARCH_EVENT, onOpenEvent);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [closeModal, ensureEntries, open, pathname]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    if (!entries) {
      void loadSearchModule()
        .then((mod) => {
          if (!cancelled) {
            setLoadFailed(false);
            setEntries((prev) => prev ?? mod.getSearchIndex());
          }
        })
        .catch(() => {
          if (!cancelled) {
            setLoadFailed(true);
          }
        });
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = window.requestAnimationFrame(() => {
      const input = dialogRef.current?.querySelector<HTMLInputElement>("input");
      input?.focus();
    });
    return () => {
      cancelled = true;
      document.body.style.overflow = prevOverflow;
      window.cancelAnimationFrame(raf);
    };
  }, [entries, open]);

  // Synchronous pre-loaded items per layer eliminate 5-way async racing & mobile listbox clipping
  const layers = useMemo<GlassSearchLayer[]>(() => {
    const all = entries ?? [];
    return [
      {
        value: "vets",
        label: t.search.vets,
        icon: <Stethoscope className="size-4" />,
        items: toLayerItems(all, "vets"),
      },
      {
        value: "fosters",
        label: t.search.shelters,
        icon: <Home className="size-4" />,
        items: toLayerItems(all, "fosters"),
      },
      {
        value: "adopt",
        label: t.search.adopt,
        icon: <HeartHandshake className="size-4" />,
        items: toLayerItems(all, "adopt"),
      },
      {
        value: "donors",
        label: t.search.donors,
        icon: <Droplets className="size-4" />,
        items: toLayerItems(all, "donors"),
      },
      {
        value: "guides",
        label: t.search.guides,
        icon: <BookOpen className="size-4" />,
        items: toLayerItems(all, "guides"),
      },
      {
        value: "pages",
        label: t.nav.more,
        icon: <Compass className="size-4" />,
        items: toLayerItems(all, "pages"),
      },
    ];
  }, [
    entries,
    t.nav.more,
    t.search.adopt,
    t.search.donors,
    t.search.guides,
    t.search.shelters,
    t.search.vets,
  ]);

  if (!open) return null;

  const trimmedQuery = query.trim();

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
      className="fixed inset-0 z-[70] flex items-start justify-center bg-[#faf9f6]/68 px-3.5 pt-[8vh] backdrop-blur-md dark:bg-black/68 sm:px-4 sm:pt-[13vh]"
    >
      <div className="relative flex w-full max-w-xl flex-col gap-2.5 sm:gap-3">
        <div className="flex items-center justify-end gap-3 px-1 sm:justify-between">
          <p className="hidden text-[11px] font-medium text-neutral-700 dark:text-zinc-300 sm:block">
            {t.dashboardUI.searchEscHint}
          </p>
          <button
            type="button"
            onClick={closeModal}
            aria-label={t.dashboardUI.searchClose}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white/88 text-neutral-900 shadow-sm backdrop-blur-md transition-colors hover:bg-white dark:border-white/15 dark:bg-zinc-900/88 dark:text-white dark:hover:bg-zinc-800"
          >
            <X className="size-4" />
          </button>
        </div>

        <GlassSearch
          arrive
          tempo="quick"
          surface="liquid"
          tint={0.9}
          layersAfter={450}
          limit={20}
          label={t.hero.searchLabel}
          placeholder={t.hero.searchPlaceholder}
          layers={layers}
          onQueryChange={(nextQuery) => {
            setQuery(nextQuery);
            if (!entries && loadFailed) {
              ensureEntries();
            }
          }}
          empty={
            <div className="px-4 py-6 text-center text-xs text-neutral-600 dark:text-neutral-300">
              {entries === null && !loadFailed ? (
                <p className="font-semibold text-neutral-900 dark:text-white">
                  {t.search.loading}
                </p>
              ) : (
                <>
                  <p className="font-semibold text-neutral-900 dark:text-white">
                    {trimmedQuery
                      ? `${t.search.noMatches} “${trimmedQuery}”`
                      : t.search.noMatches.replace(/:$/, "")}
                  </p>
                  <p className="mt-1">{t.search.noMatchesHint}</p>
                </>
              )}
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
