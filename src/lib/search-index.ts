import { ANIMALS } from "@/data/animals";
import { BLOOD_DONORS } from "@/data/donors";
import { FOSTERS } from "@/data/fosters";
import { CARE_RESOURCES } from "@/data/resources";
import { VETS } from "@/data/vets";

export type SearchCategory = "vets" | "fosters" | "adopt" | "donors" | "guides";

export interface SearchEntry {
  id: string;
  category: SearchCategory;
  label: string;
  description: string;
  meta: string;
  href: string;
  phone?: string;
  searchable: string;
  labelNormalized: string;
}

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u0980-\u09FF]+/g, " ")
    .trim();
}

let cachedIndex: SearchEntry[] | null = null;

/**
 * Lazily builds the full client-side search index so the ~150 KB vets/fosters
 * datasets stay out of the initial `/` mobile JavaScript bundle.
 */
export function getSearchIndex(): SearchEntry[] {
  if (cachedIndex) return cachedIndex;

  const vets: SearchEntry[] = VETS.map((vet) => ({
    id: `vet:${vet.id}`,
    category: "vets",
    label: vet.name,
    description: `${vet.type} · ${vet.district}, ${vet.division}`,
    meta: vet.emergency24h ? "24/7 Emergency" : vet.usesHelpline ? "DLS 16358" : vet.phone,
    href: `/vets?q=${encodeURIComponent(vet.name)}`,
    phone: vet.phone,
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
    href: `/donors?q=${encodeURIComponent(donor.petName)}`,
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

  cachedIndex = [...vets, ...fosters, ...adoptions, ...donors, ...guides];
  return cachedIndex;
}
