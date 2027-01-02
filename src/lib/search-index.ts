import { ANIMALS } from "@/data/animals";
import { BLOOD_DONORS } from "@/data/donors";
import { FOSTERS } from "@/data/fosters";
import { GUIDE_DETAILS } from "@/data/guide-content";
import { CARE_RESOURCES } from "@/data/resources";
import { VETS } from "@/data/vets";

export type SearchCategory = "vets" | "fosters" | "adopt" | "donors" | "guides" | "pages";

export interface SearchEntry {
  id: string;
  category: SearchCategory;
  label: string;
  description: string;
  meta: string;
  href: string;
  phone?: string;
  keywords: string[];
  searchable: string;
  labelNormalized: string;
}

/**
 * Bidirectional Bengali -> English & common transliteration aliases so users
 * searching in Bangla or alternate spellings match instantly.
 */
export const BN_ALIASES: Record<string, string[]> = {
  "ঢাকা": ["dhaka"],
  "চট্টগ্রাম": ["chattogram", "chittagong"],
  "সিলেট": ["sylhet"],
  "খুলনা": ["khulna"],
  "রাজশাহী": ["rajshahi"],
  "বরিশাল": ["barishal", "barisal"],
  "রংপুর": ["rangpur"],
  "ময়মনসিংহ": ["mymensingh"],
  "ধানমন্ডি": ["dhanmondi", "dhaka"],
  "উত্তরা": ["uttara", "dhaka"],
  "মিরপুর": ["mirpur", "dhaka"],
  "গুলশান": ["gulshan", "dhaka"],
  "বনানী": ["banani", "dhaka"],
  "বসুন্ধরা": ["bashundhara", "dhaka"],
  "মোহাম্মদপুর": ["mohammadpur", "dhaka"],
  "কুকুর": ["dog", "dogs", "puppy", "deshi"],
  "বিড়াল": ["cat", "cats", "kitten"],
  "জরুরি": ["emergency", "24/7", "sos", "16358"],
  "রক্ত": ["blood", "donor", "donors"],
  "রক্তদাতা": ["blood", "donor", "donors"],
  "দত্তক": ["adopt", "adoption", "rescue"],
  "স্বেচ্ছাসেবী": ["volunteer", "rescue", "team"],
  "জলাতঙ্ক": ["rabies", "vaccine", "vaccination"],
  "টিকা": ["vaccine", "vaccination", "dhppil", "tricat", "rabies"],
  "ভেট": ["vet", "veterinary", "clinic", "hospital"],
  "ডাক্তার": ["vet", "veterinary", "clinic", "hospital"],
  "শেল্টার": ["shelter", "foster", "boarding"],
  "আশ্রয়": ["shelter", "foster", "boarding"],
  "ফস্টার": ["foster", "shelter", "boarding"],
  "নিখোঁজ": ["lost", "found", "missing", "sos"],
  "রিপোর্ট": ["report", "sos", "injured", "lost"],
  "অনুদান": ["donate", "donation", "pledge", "fund"],
  "গাইড": ["guide", "care", "checklist", "diet"],
  "খাবার": ["diet", "food", "toxic", "nutrition"],
  "কুইজ": ["quiz", "matchmaker"],
  "স্মৃতি": ["memorial", "rainbow", "bridge"],
  chittagong: ["chattogram"],
  barisal: ["barishal"],
  napa: ["paracetamol", "toxic", "diet"],
};

const DIVISION_BN: Record<string, string[]> = {
  Dhaka: ["ঢাকা"],
  Chattogram: ["চট্টগ্রাম", "chittagong"],
  Sylhet: ["সিলেট"],
  Khulna: ["খুলনা"],
  Rajshahi: ["রাজশাহী"],
  Barishal: ["বরিশাল", "barisal"],
  Rangpur: ["রংপুর"],
  Mymensingh: ["ময়মনসিংহ"],
};

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u0980-\u09FF]+/g, " ")
    .trim();
}

/**
 * Returns true if `a` and `b` are within Levenshtein edit distance 1
 * (single insertion, deletion, substitution, or adjacent swap).
 */
function withinOneEdit(a: string, b: string): boolean {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  if (a === b) return true;

  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < la && j < lb) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    edits++;
    if (edits > 1) return false;
    if (la === lb) {
      // Allow adjacent transposition as 1 edit
      if (i + 1 < la && a[i] === b[j + 1] && a[i + 1] === b[j]) {
        i += 2;
        j += 2;
        continue;
      }
      i++;
      j++;
    } else if (la > lb) {
      i++;
    } else {
      j++;
    }
  }
  return true;
}

export function expandQueryGroups(rawQuery: string): string[][] {
  const normalized = normalizeText(rawQuery);
  if (!normalized) return [];
  const rawTokens = normalized.split(/\s+/).filter(Boolean);
  return rawTokens.map((token) => {
    const aliases = BN_ALIASES[token];
    return aliases ? [token, ...aliases] : [token];
  });
}

function matchesVariant(entry: SearchEntry, variant: string): number {
  const label = entry.labelNormalized;
  if (label === variant) return 100;
  if (label.startsWith(variant)) return 75;
  const labelWords = label.split(" ");
  if (labelWords.some((word) => word.startsWith(variant))) return 48;
  if (label.includes(variant)) return 36;
  if (entry.searchable.startsWith(variant)) return 26;
  if (entry.searchable.includes(variant)) return 16;

  // Lightweight 1-edit typo fallback for tokens >= 4 characters
  if (variant.length >= 4) {
    if (labelWords.some((word) => word.length >= 4 && withinOneEdit(variant, word))) {
      return 22;
    }
    const searchWords = entry.searchable.split(" ");
    for (let k = 0; k < searchWords.length; k++) {
      const word = searchWords[k];
      if (word.length >= 4 && Math.abs(word.length - variant.length) <= 1) {
        if (withinOneEdit(variant, word)) return 10;
      }
    }
  }
  return 0;
}

export function searchEntries(
  entries: SearchEntry[],
  rawQuery: string,
  category: "all" | SearchCategory = "all",
  limit = 12,
): { results: SearchEntry[]; totalMatches: number } {
  const pool =
    category === "all" ? entries : entries.filter((entry) => entry.category === category);
  const tokenGroups = expandQueryGroups(rawQuery);

  if (tokenGroups.length === 0) {
    if (category === "all") return { results: [], totalMatches: 0 };
    const sorted = [...pool].sort((a, b) => a.label.localeCompare(b.label));
    return { results: sorted.slice(0, limit), totalMatches: sorted.length };
  }

  const normalizedFull = normalizeText(rawQuery);
  const scored: Array<{ entry: SearchEntry; score: number }> = [];

  for (const entry of pool) {
    let total = 0;
    let matchedAll = true;
    for (const group of tokenGroups) {
      let bestForToken = 0;
      for (const variant of group) {
        const s = matchesVariant(entry, variant);
        if (s > bestForToken) bestForToken = s;
      }
      if (bestForToken === 0) {
        matchedAll = false;
        break;
      }
      total += bestForToken;
    }
    if (!matchedAll) continue;
    if (entry.labelNormalized.startsWith(normalizedFull)) total += 40;
    else if (entry.labelNormalized.includes(normalizedFull)) total += 20;
    if (entry.category === "pages") total += 6;
    scored.push({ entry, score: total });
  }

  scored.sort((a, b) => b.score - a.score || a.entry.label.localeCompare(b.entry.label));

  return {
    results: scored.slice(0, limit).map((item) => item.entry),
    totalMatches: scored.length,
  };
}

let cachedIndex: SearchEntry[] | null = null;

/**
 * Lazily builds the full client-side search index (145 vets, 62 shelters/fosters,
 * open adoptions, blood donors, full Care Guide topics, and quick action pages)
 * with Bengali aliases so the ~150 KB datasets stay out of `/` initial JS.
 */
export function getSearchIndex(): SearchEntry[] {
  if (cachedIndex) return cachedIndex;

  const vets: SearchEntry[] = VETS.map((vet) => {
    const divBn = DIVISION_BN[vet.division] ?? [];
    const keywords = [
      vet.district,
      vet.division,
      ...divBn,
      vet.type,
      "vet",
      "ভেট",
      "ডাক্তার",
      ...(vet.emergency24h ? ["24/7", "emergency", "জরুরি", "hospital"] : []),
      ...(vet.usesHelpline ? ["16358", "dls", "helpline"] : []),
      ...vet.services,
    ];
    return {
      id: `vet:${vet.id}`,
      category: "vets",
      label: vet.name,
      description: `${vet.type} · ${vet.district}, ${vet.division}`,
      meta: vet.emergency24h ? "24/7 Emergency" : vet.usesHelpline ? "DLS 16358" : vet.phone,
      href: `/vets?q=${encodeURIComponent(vet.name)}`,
      phone: vet.phone,
      keywords,
      labelNormalized: normalizeText(vet.name),
      searchable: normalizeText(
        [
          vet.name,
          vet.district,
          vet.division,
          ...divBn,
          vet.address,
          vet.type,
          "vet veterinary clinic hospital ভেট ডাক্তার",
          vet.emergency24h ? "24/7 emergency hospital জরুরি" : "",
          vet.usesHelpline ? "16358 dls helpline" : "",
          ...vet.services.map((service) => service.replace(/&/g, " and ")),
        ].join(" "),
      ),
    };
  });

  const fosters: SearchEntry[] = FOSTERS.map((home) => {
    const divBn = DIVISION_BN[home.division] ?? [];
    const speciesBn = [
      ...(home.species.includes("dog") ? ["কুকুর"] : []),
      ...(home.species.includes("cat") ? ["বিড়াল"] : []),
    ];
    const keywords = [
      home.area,
      home.city,
      home.division,
      ...divBn,
      home.category,
      "shelter",
      "foster",
      "boarding",
      "শেল্টার",
      "ফস্টার",
      ...home.species,
      ...speciesBn,
      ...home.tags,
    ];
    return {
      id: `foster:${home.id}`,
      category: "fosters",
      label: home.name,
      description: `${
        home.category === "shelter"
          ? "Shelter"
          : home.category === "boarding"
            ? "Boarding"
            : "Foster home"
      } · ${home.area}, ${home.city}`,
      meta: home.division,
      href: `/fosters?q=${encodeURIComponent(home.name)}`,
      phone: home.phone ?? undefined,
      keywords,
      labelNormalized: normalizeText(home.name),
      searchable: normalizeText(
        [
          home.name,
          home.area,
          home.city,
          home.division,
          ...divBn,
          home.category,
          home.address,
          ...home.tags,
          ...home.species,
          ...speciesBn,
          "shelter foster boarding শেল্টার ফস্টার আশ্রয়",
        ].join(" "),
      ),
    };
  });

  const adoptions: SearchEntry[] = ANIMALS.filter((animal) => animal.status === "open").map(
    (animal) => {
      const speciesBn = animal.species === "dog" ? "কুকুর" : animal.species === "cat" ? "বিড়াল" : "";
      const keywords = [
        animal.name,
        animal.breed,
        animal.species,
        speciesBn,
        animal.area,
        "adopt",
        "adoption",
        "দত্তক",
        "ঢাকা",
        ...(animal.vaccinated ? ["vaccinated", "টিকা"] : []),
      ].filter(Boolean);
      return {
        id: `adopt:${animal.id}`,
        category: "adopt",
        label: `${animal.name} — ${animal.breed}`,
        description: `${animal.species === "dog" ? "Dog" : animal.species === "cat" ? "Cat" : animal.species} · ${animal.area}`,
        meta: `${animal.age} · ${animal.gender}`,
        href: `/adopt/${animal.id}`,
        keywords,
        labelNormalized: normalizeText(`${animal.name} ${animal.breed}`),
        searchable: normalizeText(
          [
            animal.name,
            animal.breed,
            animal.species,
            speciesBn,
            animal.area,
            animal.age,
            animal.gender,
            animal.description,
            animal.vaccinated ? "vaccinated টিকা" : "",
            "adopt adoption rescue দত্তক ঢাকা চট্টগ্রাম",
          ].join(" "),
        ),
      };
    },
  );

  const donors: SearchEntry[] = BLOOD_DONORS.map((donor) => {
    const speciesBn = donor.species === "dog" ? "কুকুর" : "বিড়াল";
    const keywords = [
      donor.petName,
      donor.bloodType,
      donor.species,
      speciesBn,
      donor.area,
      donor.city,
      "blood",
      "donor",
      "রক্ত",
      "রক্তদাতা",
    ];
    return {
      id: `donor:${donor.id}`,
      category: "donors",
      label: `${donor.petName} — ${donor.bloodType} Donor`,
      description: `${donor.species === "dog" ? "Dog" : "Cat"} · ${donor.area}, ${donor.city}`,
      meta: donor.available ? "Available now" : "Unavailable",
      href: `/donors?q=${encodeURIComponent(donor.petName)}`,
      keywords,
      labelNormalized: normalizeText(`${donor.petName} ${donor.bloodType}`),
      searchable: normalizeText(
        [
          donor.petName,
          donor.bloodType,
          donor.species,
          speciesBn,
          donor.area,
          donor.city,
          donor.badge,
          donor.available ? "available" : "unavailable",
          "blood donor রক্ত রক্তদাতা ঢাকা চট্টগ্রাম সিলেট",
        ].join(" "),
      ),
    };
  });

  const guides: SearchEntry[] = CARE_RESOURCES.map((guide) => {
    const detail = GUIDE_DETAILS[guide.slug];
    const detailBlob = detail
      ? [
          detail.intro,
          ...detail.takeaways,
          ...(detail.checklist?.map((c) => `${c.text} ${c.tip ?? ""}`) ?? []),
          ...(detail.toxicity?.map((row) => `${row.item} ${row.status} ${row.note}`) ?? []),
          ...(detail.timeline?.map((row) => `${row.age} ${row.vaccine} ${row.note}`) ?? []),
          detail.localTip,
        ].join(" ")
      : "";

    const keywords = [
      guide.category,
      guide.species,
      guide.legacySource,
      "guide",
      "care",
      "গাইড",
      "খাবার",
      "টিকা",
      "জলাতঙ্ক",
      "rabies",
      "vaccine",
      "paracetamol",
      "napa",
      "16358",
    ];
    return {
      id: `guide:${guide.slug}`,
      category: "guides",
      label: guide.title,
      description: `${guide.category} · ${guide.readTime}`,
      meta:
        guide.species === "all"
          ? "Dogs & Cats"
          : `${guide.species === "dog" ? "Dog" : "Cat"} care`,
      href: `/guides/${guide.slug}`,
      keywords,
      labelNormalized: normalizeText(guide.title),
      searchable: normalizeText(
        [
          guide.title,
          guide.summary,
          guide.category,
          guide.species,
          guide.species === "dog" ? "কুকুর" : guide.species === "cat" ? "বিড়াল" : "কুকুর বিড়াল",
          guide.legacySource,
          guide.readTime,
          detailBlob,
          "care guide গাইড জলাতঙ্ক টিকা খাবার",
        ].join(" "),
      ),
    };
  });

  const pages: SearchEntry[] = [
    {
      id: "page:volunteer",
      category: "pages",
      label: "Become a Volunteer — Rescue Squad",
      description: "Join Bangladesh's dog & cat rescue volunteer team",
      meta: "Page",
      href: "/volunteer",
      keywords: ["volunteer", "rescue", "team", "squad", "help", "স্বেচ্ছাসেবী", "কুকুর", "বিড়াল"],
      labelNormalized: "become a volunteer rescue squad",
      searchable: normalizeText(
        "volunteer join rescue team squad help apply স্বেচ্ছাসেবী রেসকিউ টিম কুকুর বিড়াল",
      ),
    },
    {
      id: "page:report",
      category: "pages",
      label: "Report Animal SOS — Lost, Found & Injured",
      description: "4-step emergency rescue alert with map pin & photo upload",
      meta: "Emergency",
      href: "/report",
      keywords: ["report", "sos", "emergency", "injured", "lost", "found", "রিপোর্ট", "জরুরি", "নিখোঁজ"],
      labelNormalized: "report animal sos lost found injured",
      searchable: normalizeText(
        "report sos emergency injured stray accident lost found alert রিপোর্ট জরুরি আহত নিখোঁজ",
      ),
    },
    {
      id: "page:lost-found",
      category: "pages",
      label: "Lost & Found Live Board",
      description: "Browse active missing & found pet alerts across Bangladesh",
      meta: "Live Feed",
      href: "/lost-found",
      keywords: ["lost", "found", "missing", "board", "alerts", "নিখোঁজ", "পাওয়া গেছে"],
      labelNormalized: "lost found live board",
      searchable: normalizeText("lost found missing pet board alerts sightings নিখোঁজ পাওয়া"),
    },
    {
      id: "page:donate",
      category: "pages",
      label: "Support Funds & Rescue Pledges",
      description: "Sponsor rabies vaccines, spay/neuter & emergency medicine",
      meta: "Support",
      href: "/donate",
      keywords: ["donate", "donation", "fund", "pledge", "vaccine", "rabies", "spay", "neuter", "অনুদান"],
      labelNormalized: "support funds rescue pledges",
      searchable: normalizeText(
        "donate donation support fund pledge medicine rabies vaccine spay neuter অনুদান সহায়তা",
      ),
    },
    {
      id: "page:quiz",
      category: "pages",
      label: "Companion Matchmaker Quiz",
      description: "Find whether a Deshi dog or cat best fits your home",
      meta: "Interactive",
      href: "/quiz",
      keywords: ["quiz", "matchmaker", "pet", "adopt", "কুইজ"],
      labelNormalized: "companion matchmaker quiz",
      searchable: normalizeText("quiz matchmaker find pet dog cat lifestyle কুইজ"),
    },
    {
      id: "page:memorial",
      category: "pages",
      label: "Rainbow Bridge Memorial Wall",
      description: "Honor beloved dogs & cats with tributes and sky lanterns",
      meta: "Community",
      href: "/memorial",
      keywords: ["memorial", "rainbow", "bridge", "tribute", "lantern", "স্মৃতি"],
      labelNormalized: "rainbow bridge memorial wall",
      searchable: normalizeText("memorial rainbow bridge tribute sky lantern honor স্মৃতি ফানুস"),
    },
    {
      id: "page:faq",
      category: "pages",
      label: "Frequently Asked Questions (FAQ)",
      description: "Kuttawaala + Catwaala consolidation, adoption & DLS 16358 answers",
      meta: "Help",
      href: "/faq",
      keywords: ["faq", "questions", "help", "kuttawaala", "catwaala", "16358", "প্রশ্নোত্তর"],
      labelNormalized: "frequently asked questions faq",
      searchable: normalizeText("faq questions answers help kuttawaala catwaala 16358 প্রশ্নোত্তর"),
    },
    {
      id: "page:community",
      category: "pages",
      label: "Community Hub — 547K+ Members",
      description: "Official Kuttawaala & Catwaala Facebook groups and rescue guidelines",
      meta: "Community",
      href: "/community",
      keywords: ["community", "facebook", "groups", "kuttawaala", "catwaala", "কমিউনিটি"],
      labelNormalized: "community hub 547k members",
      searchable: normalizeText("community hub facebook group kuttawaala catwaala কমিউনিটি"),
    },
    {
      id: "page:dogs",
      category: "pages",
      label: "Dogs Hub (Kuttawaala)",
      description: "Deshi dog adoption, care guides, rescue alerts & 17K+ group",
      meta: "Dogs",
      href: "/dogs",
      keywords: ["dogs", "dog", "kuttawaala", "puppy", "deshi", "কুকুর"],
      labelNormalized: "dogs hub kuttawaala",
      searchable: normalizeText("dogs hub kuttawaala deshi puppy adoption rescue কুকুর"),
    },
    {
      id: "page:cats",
      category: "pages",
      label: "Cats Hub (Catwaala)",
      description: "Cat & kitten adoption, care guides, rescue alerts & 450K+ group",
      meta: "Cats",
      href: "/cats",
      keywords: ["cats", "cat", "catwaala", "kitten", "বিড়াল"],
      labelNormalized: "cats hub catwaala",
      searchable: normalizeText("cats hub catwaala kitten adoption rescue বিড়াল"),
    },
    {
      id: "page:about",
      category: "pages",
      label: "About PawNir & Contact",
      description: "Our unified mission, DLS 16358 helpline & direct contact",
      meta: "About",
      href: "/about",
      keywords: ["about", "contact", "mission", "16358", "helpline", "যোগাযোগ"],
      labelNormalized: "about pawnir contact",
      searchable: normalizeText("about contact mission email pawnir 16358 helpline যোগাযোগ"),
    },
  ];

  cachedIndex = [...vets, ...fosters, ...adoptions, ...donors, ...guides, ...pages];
  return cachedIndex;
}
