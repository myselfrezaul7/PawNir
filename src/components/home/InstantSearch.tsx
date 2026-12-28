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
  Droplets,
  HeartHandshake,
  Home as HomeIcon,
  Search,
  Stethoscope,
  X,
} from "lucide-react";
import { ANIMALS } from "@/data/animals";
import { BLOOD_DONORS } from "@/data/donors";
import { FOSTERS } from "@/data/fosters";
import { CARE_RESOURCES } from "@/data/resources";
import { VETS } from "@/data/vets";

type SearchCategory = "vets" | "fosters" | "adopt" | "donors" | "guides";
type SearchFilter = "all" | SearchCategory;

interface SearchEntry {
  id: string;
  category: SearchCategory;
  label: string;
  description: string;
  meta: string;
  href: string;
  searchable: string;
  labelNormalized: string;
}

interface InstantSearchProps {
  label?: string;
  placeholder?: string;
  className?: string;
}

const CATEGORY_META: Record<
  SearchCategory,
  { filterLabel: string; badgeLabel: string; icon: typeof Stethoscope; tone: string }
> = {
  vets: {
    filterLabel: "Vets",
    badgeLabel: "Vet",
    icon: Stethoscope,
    tone: "bg-emerald-600/12 text-emerald-700 dark:text-emerald-300",
  },
  fosters: {
    filterLabel: "Shelters",
    badgeLabel: "Shelter",
    icon: HomeIcon,
    tone: "bg-sky-600/12 text-sky-700 dark:text-sky-300",
  },
  adopt: {
    filterLabel: "Adopt",
    badgeLabel: "Adopt",
    icon: HeartHandshake,
    tone: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  },
  donors: {
    filterLabel: "Donors",
    badgeLabel: "Donor",
    icon: Droplets,
    tone: "bg-rose-500/12 text-rose-700 dark:text-rose-300",
  },
  guides: {
    filterLabel: "Guides",
    badgeLabel: "Guide",
    icon: BookOpen,
    tone: "bg-stone-500/12 text-stone-700 dark:text-stone-300",
  },
};

const FILTERS: SearchFilter[] = ["all", "vets", "fosters", "adopt", "donors", "guides"];

const QUICK_SEARCHES = ["Dhaka", "24/7 emergency", "Mimi", "DEA 1.1", "cat"];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u0980-\u09FF]+/g, " ")
    .trim();
}

function buildSearchIndex(): SearchEntry[] {
  const vets: SearchEntry[] = VETS.map((vet) => ({
    id: `vet:${vet.id}`,
    category: "vets",
    label: vet.name,
    description: `${vet.type} · ${vet.district}, ${vet.division}`,
    meta: vet.emergency24h ? "24/7 Emergency" : vet.usesHelpline ? "DLS 16358" : vet.phone,
    href: `/vets?q=${encodeURIComponent(vet.name)}`,
    labelNormalized: normalizeText(vet.name),
    searchable: normalizeText(
      [
        vet.name,
        vet.district,
        vet.division,
        vet.address,
        vet.type,
        vet.emergency24h ? "24/7 emergency hospital" : "",
        vet.usesHelpline ? "16358 dls helpline" : "",
        ...vet.services.map((service) => service.replace(/&/g, " and ")),
      ].join(" "),
    ),
  }));

  const fosters: SearchEntry[] = FOSTERS.map((home) => ({
    id: `foster:${home.id}`,
    category: "fosters",
    label: home.name,
    description: `${home.category === "shelter" ? "Shelter" : home.category === "boarding" ? "Boarding" : "Foster home"} · ${home.area}, ${home.city}`,
    meta: home.division,
    href: "/fosters",
    labelNormalized: normalizeText(home.name),
    searchable: normalizeText(
      [
        home.name,
        home.area,
        home.city,
        home.division,
        home.category,
        home.address,
        ...home.tags,
        ...home.species,
        "shelter foster boarding",
      ].join(" "),
    ),
  }));

  const adoptions: SearchEntry[] = ANIMALS.filter((animal) => animal.status === "open").map(
    (animal) => ({
      id: `adopt:${animal.id}`,
      category: "adopt",
      label: `${animal.name} — ${animal.breed}`,
      description: `${animal.species === "dog" ? "Dog" : "Cat"} · ${animal.area}`,
      meta: `${animal.age} · ${animal.gender}`,
      href: `/adopt/${animal.id}`,
      labelNormalized: normalizeText(`${animal.name} ${animal.breed}`),
      searchable: normalizeText(
        [
          animal.name,
          animal.breed,
          animal.species,
          animal.area,
          animal.age,
          animal.gender,
          animal.description,
          animal.vaccinated ? "vaccinated" : "",
          "adopt adoption",
        ].join(" "),
      ),
    }),
  );

  const donors: SearchEntry[] = BLOOD_DONORS.map((donor) => ({
    id: `donor:${donor.id}`,
    category: "donors",
    label: `${donor.petName} — ${donor.bloodType} Donor`,
    description: `${donor.species === "dog" ? "Dog" : "Cat"} · ${donor.area}, ${donor.city}`,
    meta: donor.available ? "Available now" : "Unavailable",
    href: "/donors",
    labelNormalized: normalizeText(`${donor.petName} ${donor.bloodType}`),
    searchable: normalizeText(
      [
        donor.petName,
        donor.bloodType,
        donor.species,
        donor.area,
        donor.city,
        donor.badge,
        donor.available ? "available" : "unavailable",
        "blood donor",
      ].join(" "),
    ),
  }));

  const guides: SearchEntry[] = CARE_RESOURCES.map((guide) => ({
    id: `guide:${guide.slug}`,
    category: "guides",
    label: guide.title,
    description: `${guide.category} · ${guide.readTime}`,
    meta: guide.species === "all" ? "Dogs & Cats" : `${guide.species === "dog" ? "Dog" : "Cat"} care`,
    href: `/guides/${guide.slug}`,
    labelNormalized: normalizeText(guide.title),
    searchable: normalizeText(
      [
        guide.title,
        guide.summary,
        guide.category,
        guide.species,
        guide.legacySource,
        guide.readTime,
        "care guide",
      ].join(" "),
    ),
  }));

  return [...vets, ...fosters, ...adoptions, ...donors, ...guides];
}

const SEARCH_INDEX = buildSearchIndex();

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

export function InstantSearch({
  label = "Search PawNir",
  placeholder = "Search 145 vets, 62 shelters, pets, donors & guides…",
  className = "",
}: InstantSearchProps) {
  const router = useRouter();
  const rootRef = useRef<HTMLFormElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listboxId = useId();
  const inputId = useId();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<SearchFilter>("all");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const deferredQuery = useDeferredValue(query);

  const normalizedQuery = useMemo(() => normalizeText(deferredQuery), [deferredQuery]);

  const { results, totalMatches } = useMemo(() => {
    const pool =
      category === "all"
        ? SEARCH_INDEX
        : SEARCH_INDEX.filter((entry) => entry.category === category);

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
  }, [category, normalizedQuery]);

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
    closeAndReset();
    router.push(entry.href);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (results.length > 0) {
      goToEntry(results[safeActiveIndex]);
      return;
    }
    const trimmed = query.trim();
    if (trimmed.length > 0) {
      closeAndReset();
      router.push(`/vets?q=${encodeURIComponent(trimmed)}`);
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
      if (!open) setOpen(true);
      if (results.length > 0) {
        setActiveIndex((current) => {
          const currentSafe = current >= results.length ? 0 : current;
          return (currentSafe + 1) % results.length;
        });
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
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
        className={`relative flex min-h-14 items-center gap-2 rounded-2xl border bg-surface/95 px-3 shadow-lg shadow-black/5 transition-[border-color,box-shadow] duration-200 sm:rounded-full ${
          open
            ? "border-emerald-600/50 ring-4 ring-emerald-600/10"
            : "border-border/90"
        }`}
      >
        <Search
          className="size-5 shrink-0 text-emerald-700 dark:text-emerald-400"
          aria-hidden="true"
        />
        <label htmlFor={inputId} className="sr-only">
          {label}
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
            setQuery(event.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="min-h-14 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground sm:text-sm [&::-webkit-search-cancel-button]:hidden"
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
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
        <button
          type="submit"
          className="hidden min-h-10 shrink-0 items-center justify-center rounded-full bg-foreground px-4 text-xs font-semibold text-background transition-[transform,background-color] duration-150 hover:opacity-90 active:scale-95 sm:inline-flex"
        >
          Search
        </button>
      </div>

      {showPanel && (
        <div className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-30 rounded-2xl border border-border/90 bg-surface p-2 shadow-2xl shadow-black/15">
          <div
            role="group"
            aria-label="Filter search by category"
            className="flex flex-wrap gap-1.5 border-b border-border/70 px-1 pb-2.5 pt-1"
          >
            {FILTERS.map((filter) => {
              const active = category === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setCategory(filter);
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                  className={`inline-flex min-h-10 items-center justify-center rounded-full px-3 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-foreground text-background"
                      : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {filter === "all" ? "All" : CATEGORY_META[filter].filterLabel}
                </button>
              );
            })}
          </div>

          {results.length > 0 ? (
            <>
              <div className="flex items-center justify-between px-2 pb-1 pt-2 text-[11px] font-medium text-muted-foreground">
                <span aria-live="polite">
                  {totalMatches > results.length
                    ? `Top ${results.length} of ${totalMatches} matches`
                    : `${totalMatches} ${totalMatches === 1 ? "match" : "matches"}`}
                </span>
                <span className="hidden sm:inline">↑↓ to browse · Enter to open</span>
              </div>
              <div
                id={listboxId}
                role="listbox"
                aria-label="Search results"
                className="max-h-[min(22rem,55vh)] space-y-0.5 overflow-y-auto overscroll-contain pr-0.5"
              >
                {results.map((entry, index) => {
                  const meta = CATEGORY_META[entry.category];
                  const Icon = meta.icon;
                  const active = index === safeActiveIndex;
                  return (
                    <button
                      key={entry.id}
                      id={`${listboxId}-option-${index}`}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onPointerEnter={() => setActiveIndex(index)}
                      onClick={() => goToEntry(entry)}
                      className={`flex min-h-12 w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors ${
                        active ? "bg-muted" : "hover:bg-muted/60"
                      }`}
                    >
                      <span
                        className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl ${meta.tone}`}
                      >
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-foreground">
                            {entry.label}
                          </span>
                          <span className="ml-auto shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                            {meta.badgeLabel}
                          </span>
                        </span>
                        <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                          <span className="truncate">{entry.description}</span>
                          <span aria-hidden="true">·</span>
                          <span className="shrink-0">{entry.meta}</span>
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : hasQuery ? (
            <div id={listboxId} role="listbox" aria-label="Search results" className="px-3 py-5 text-center">
              <p className="text-sm font-semibold text-foreground">
                No matches for &ldquo;{query.trim()}&rdquo;
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try a district, clinic name, breed, blood type, or press Enter to search vets.
              </p>
            </div>
          ) : (
            <div id={listboxId} role="listbox" aria-label="Search suggestions" className="px-2 pb-1 pt-2.5">
              <p className="text-xs font-medium text-muted-foreground">
                Search 145 vets, 62 shelters, adoptions, blood donors &amp; care guides.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {QUICK_SEARCHES.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => {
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
          )}
        </div>
      )}
    </form>
  );
}
