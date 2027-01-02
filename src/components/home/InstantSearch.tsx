"use client";

import { useRouter } from "next/navigation";
import {
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  BookOpen,
  Clock,
  Droplets,
  HeartHandshake,
  Home as HomeIcon,
  Loader2,
  Phone,
  Search,
  Stethoscope,
  X,
} from "lucide-react";
import { openGlobalSearch } from "@/components/shared/GlobalSearchModal";
import { useLanguage } from "@/contexts/LanguageContext";
import type { SearchCategory, SearchEntry } from "@/lib/search-index";

type SearchFilter = "all" | SearchCategory;

interface InstantSearchProps {
  label?: string;
  placeholder?: string;
  className?: string;
}

const RECENT_STORAGE_KEY = "pawnir_recent_searches_v1";
const MAX_RECENT = 4;

const CATEGORY_STYLE: Record<
  SearchCategory,
  { icon: typeof Stethoscope; tone: string }
> = {
  vets: {
    icon: Stethoscope,
    tone: "bg-emerald-600/12 text-emerald-700 dark:text-emerald-300",
  },
  fosters: {
    icon: HomeIcon,
    tone: "bg-sky-600/12 text-sky-700 dark:text-sky-300",
  },
  adopt: {
    icon: HeartHandshake,
    tone: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  },
  donors: {
    icon: Droplets,
    tone: "bg-rose-500/12 text-rose-700 dark:text-rose-300",
  },
  guides: {
    icon: BookOpen,
    tone: "bg-stone-500/12 text-stone-700 dark:text-stone-300",
  },
};

const FILTERS: SearchFilter[] = ["all", "vets", "fosters", "adopt", "donors", "guides"];
const QUICK_SEARCHES = ["Dhaka", "24/7 emergency", "Mimi", "DEA 1.1", "cat"];

function normalizeQueryText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u0980-\u09FF]+/g, " ")
    .trim();
}

function scoreEntry(entry: SearchEntry, normalizedQuery: string, tokens: string[]): number {
  const label = entry.labelNormalized;
  let score = 0;

  if (label === normalizedQuery) score += 120;
  else if (label.startsWith(normalizedQuery)) score += 90;
  else if (label.includes(normalizedQuery)) score += 60;

  if (entry.searchable.startsWith(normalizedQuery)) score += 20;

  for (const token of tokens) {
    if (token.length === 0) continue;
    if (label.split(" ").some((word) => word.startsWith(token))) {
      score += 18;
    } else if (label.includes(token)) {
      score += 12;
    } else if (entry.searchable.includes(token)) {
      score += 6;
    } else {
      return 0;
    }
  }

  return score;
}

function readRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string").slice(0, MAX_RECENT)
      : [];
  } catch {
    return [];
  }
}

function saveRecentSearch(term: string, prev: string[]): string[] {
  const cleaned = term.trim().slice(0, 60);
  if (cleaned.length < 2) return prev;
  const next = [cleaned, ...prev.filter((item) => item.toLowerCase() !== cleaned.toLowerCase())].slice(
    0,
    MAX_RECENT,
  );
  try {
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

// Module-level promise cache so the ~150 KB directory index loads once on first interaction
let indexPromise: Promise<SearchEntry[]> | null = null;

function loadSearchIndex(): Promise<SearchEntry[]> {
  if (!indexPromise) {
    indexPromise = import("@/lib/search-index").then((mod) => mod.getSearchIndex());
  }
  return indexPromise;
}

export function InstantSearch({
  label,
  placeholder,
  className = "",
}: InstantSearchProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const rootRef = useRef<HTMLFormElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listboxId = useId();
  const inputId = useId();

  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const [loadingIndex, setLoadingIndex] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<SearchFilter>("all");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const deferredQuery = useDeferredValue(query);

  const ensureIndexLoaded = () => {
    if (index || loadingIndex) return;
    setLoadingIndex(true);
    void loadSearchIndex()
      .then((entries) => {
        setIndex(entries);
      })
      .finally(() => {
        setLoadingIndex(false);
      });
  };

  useEffect(() => {
    // Load recent searches on client mount to prevent SSR hydration mismatch
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRecentSearches(readRecentSearches());
  }, []);

  const categoryLabels: Record<SearchFilter, string> = {
    all: t.search.all,
    vets: t.search.vets,
    fosters: t.search.shelters,
    adopt: t.search.adopt,
    donors: t.search.donors,
    guides: t.search.guides,
  };

  const normalizedQuery = useMemo(() => normalizeQueryText(deferredQuery), [deferredQuery]);

  const { results, totalMatches } = useMemo(() => {
    if (!index) return { results: [] as SearchEntry[], totalMatches: 0 };

    const pool =
      category === "all" ? index : index.filter((entry) => entry.category === category);

    if (normalizedQuery.length === 0) {
      if (category === "all") {
        return { results: [] as SearchEntry[], totalMatches: 0 };
      }
      const categoryResults = [...pool].sort((a, b) => a.label.localeCompare(b.label)).slice(0, 8);
      return { results: categoryResults, totalMatches: pool.length };
    }

    const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
    const scored = pool
      .map((entry) => ({ entry, score: scoreEntry(entry, normalizedQuery, tokens) }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || a.entry.label.localeCompare(b.entry.label));

    return {
      results: scored.slice(0, 8).map((item) => item.entry),
      totalMatches: scored.length,
    };
  }, [index, category, normalizedQuery]);

  const safeActiveIndex =
    results.length === 0 ? 0 : Math.min(activeIndex, results.length - 1);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  const closeAndReset = () => {
    setOpen(false);
    setQuery("");
    setCategory("all");
    setActiveIndex(0);
  };

  const goToEntry = (entry: SearchEntry) => {
    const term = query.trim() || entry.label.split("—")[0]?.trim() || entry.label;
    setRecentSearches((prev) => saveRecentSearch(term, prev));
    closeAndReset();
    router.push(entry.href);
  };

  const clearRecent = () => {
    setRecentSearches([]);
    try {
      window.localStorage.removeItem(RECENT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (results.length > 0) {
      goToEntry(results[safeActiveIndex]);
      return;
    }
    const trimmed = query.trim();
    if (trimmed.length > 0) {
      setRecentSearches((prev) => saveRecentSearch(trimmed, prev));
      closeAndReset();
      const destination =
        category === "fosters"
          ? `/fosters?q=${encodeURIComponent(trimmed)}`
          : category === "donors"
            ? `/donors?q=${encodeURIComponent(trimmed)}`
            : category === "adopt"
              ? "/adopt"
              : category === "guides"
                ? "/guides"
                : `/vets?q=${encodeURIComponent(trimmed)}`;
      router.push(destination);
      return;
    }
    if (category !== "all") {
      closeAndReset();
      const destination =
        category === "fosters"
          ? "/fosters"
          : category === "adopt"
            ? "/adopt"
            : category === "donors"
              ? "/donors"
              : category === "guides"
                ? "/guides"
                : "/vets";
      router.push(destination);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      ensureIndexLoaded();
      if (!open) setOpen(true);
      if (results.length > 0) {
        setActiveIndex((current) => {
          const currentSafe = current >= results.length ? 0 : current;
          return (currentSafe + 1) % results.length;
        });
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      ensureIndexLoaded();
      if (!open) setOpen(true);
      if (results.length > 0) {
        setActiveIndex((current) => {
          const currentSafe = current >= results.length ? 0 : current;
          return (currentSafe - 1 + results.length) % results.length;
        });
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const showPanel = open;
  const hasQuery = query.trim().length > 0;
  const effectiveLabel = label ?? t.hero.searchLabel;
  const effectivePlaceholder = placeholder ?? t.search.placeholder;

  return (
    <form
      ref={rootRef}
      role="search"
      onSubmit={handleSubmit}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
      className={`relative w-full ${className}`}
    >
      <div
        className={`glass-tile relative flex min-h-12 items-center gap-2 rounded-full px-3.5 transition-[border-color,box-shadow] duration-200 focus-within:border-emerald-600/45 focus-within:ring-4 focus-within:ring-emerald-600/10 ${
          open ? "border-emerald-600/45 ring-4 ring-emerald-600/10" : ""
        }`}
      >
        {loadingIndex ? (
          <Loader2
            className="size-4.5 shrink-0 animate-spin text-emerald-700 dark:text-emerald-400"
            aria-hidden="true"
          />
        ) : (
          <Search
            className="size-4.5 shrink-0 text-emerald-700 dark:text-emerald-400"
            aria-hidden="true"
          />
        )}
        <label htmlFor={inputId} className="sr-only">
          {effectiveLabel}
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            showPanel && results.length > 0 ? `${listboxId}-option-${safeActiveIndex}` : undefined
          }
          enterKeyHint="search"
          inputMode="search"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            ensureIndexLoaded();
            setQuery(event.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onFocus={() => {
            ensureIndexLoaded();
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={effectivePlaceholder}
          className="min-h-12 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 placeholder:text-muted-foreground sm:text-sm [&::-webkit-search-cancel-button]:hidden"
        />
        {hasQuery && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              setActiveIndex(0);
              inputRef.current?.focus();
            }}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
        <button
          type="button"
          onClick={openGlobalSearch}
          aria-label="Open command search"
          className="hidden shrink-0 items-center rounded-md border border-border/80 bg-muted/70 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
        >
          {t.dashboardUI.searchShortcut}
        </button>
        <button
          type="submit"
          className="hidden min-h-9 shrink-0 items-center justify-center rounded-full bg-foreground px-4 text-xs font-semibold text-background transition-[transform,background-color] duration-150 hover:opacity-90 active:scale-95 sm:inline-flex"
        >
          {t.search.button}
        </button>
      </div>

      {showPanel && (
        <div className="glass-tile absolute inset-x-0 top-[calc(100%+0.5rem)] z-30 rounded-[24px] p-2">
          <div
            role="group"
            aria-label="Filter search by category"
            className="scrollbar-none flex gap-1.5 overflow-x-auto border-b border-border/70 px-1 pb-2.5 pt-1 sm:flex-wrap"
          >
            {FILTERS.map((filter) => {
              const active = category === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    ensureIndexLoaded();
                    setCategory(filter);
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                  className={`inline-flex min-h-10 shrink-0 items-center justify-center rounded-full px-3 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-foreground text-background"
                      : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {categoryLabels[filter]}
                </button>
              );
            })}
          </div>

          {loadingIndex && !index ? (
            <div className="flex items-center justify-center gap-2 px-3 py-6 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-emerald-600" />
              <span>{t.search.loading}</span>
            </div>
          ) : results.length > 0 ? (
            <>
              <div className="flex items-center justify-between px-2 pb-1 pt-2 text-[11px] font-medium text-muted-foreground">
                <span aria-live="polite">
                  {totalMatches > results.length
                    ? `Top ${results.length} / ${totalMatches}`
                    : `${totalMatches}`}
                </span>
                <span className="hidden sm:inline">{t.search.browseHint}</span>
              </div>
              <div
                id={listboxId}
                role="listbox"
                aria-label="Search results"
                className="max-h-[min(22rem,55vh)] space-y-0.5 overflow-y-auto overscroll-contain pr-0.5"
              >
                {results.map((entry, indexIdx) => {
                  const style = CATEGORY_STYLE[entry.category];
                  const Icon = style.icon;
                  const active = indexIdx === safeActiveIndex;
                  const isVetWithPhone = entry.category === "vets" && Boolean(entry.phone);

                  return (
                    <div
                      key={entry.id}
                      id={`${listboxId}-option-${indexIdx}`}
                      role="option"
                      aria-selected={active}
                      onPointerEnter={() => setActiveIndex(indexIdx)}
                      className={`flex min-h-12 w-full items-center gap-1.5 rounded-xl px-1.5 py-1 transition-colors ${
                        active ? "bg-muted" : "hover:bg-muted/60"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => goToEntry(entry)}
                        className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-1 py-1 text-left"
                      >
                        <span
                          className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl ${style.tone}`}
                        >
                          <Icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold text-foreground">
                              {entry.label}
                            </span>
                            {!isVetWithPhone && (
                              <span className="ml-auto shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                                {categoryLabels[entry.category]}
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                            <span className="truncate">{entry.description}</span>
                            <span aria-hidden="true">·</span>
                            <span className="shrink-0">{entry.meta}</span>
                          </span>
                        </span>
                      </button>

                      {isVetWithPhone && entry.phone && (
                        <a
                          href={`tel:${entry.phone.replace(/[^\d+]/g, "")}`}
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`${t.search.call} ${entry.label}`}
                          className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-xl bg-emerald-700 px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-600"
                        >
                          <Phone className="size-3.5" />
                          <span>{t.search.call}</span>
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          ) : hasQuery ? (
            <div id={listboxId} role="listbox" aria-label="Search results" className="px-3 py-5 text-center">
              <p className="text-sm font-semibold text-foreground">
                {t.search.noMatches} &ldquo;{query.trim()}&rdquo;
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t.search.noMatchesHint}
              </p>
            </div>
          ) : (
            <div id={listboxId} role="listbox" aria-label="Search suggestions" className="space-y-3 px-2 pb-1.5 pt-2.5">
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3" /> {t.search.recent}
                    </span>
                    <button
                      type="button"
                      onClick={clearRecent}
                      className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                    >
                      {t.search.clearRecent}
                    </button>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {recentSearches.map((recent) => (
                      <button
                        key={recent}
                        type="button"
                        onClick={() => {
                          ensureIndexLoaded();
                          setQuery(recent);
                          setActiveIndex(0);
                          inputRef.current?.focus();
                        }}
                        className="inline-flex min-h-9 items-center gap-1 rounded-full border border-emerald-600/25 bg-emerald-600/8 px-3 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-600/15 dark:text-emerald-300"
                      >
                        {recent}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  {t.search.intro}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {QUICK_SEARCHES.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => {
                        ensureIndexLoaded();
                        setQuery(suggestion);
                        setActiveIndex(0);
                        inputRef.current?.focus();
                      }}
                      className="inline-flex min-h-10 items-center rounded-full bg-muted/70 px-3 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </form>
  );
}
