import type { LegacySource } from "./vets";

export interface CareResource {
  slug: string;
  title: string;
  summary: string;
  species: "all" | "dog" | "cat";
  category: "Guide" | "Directory" | "Nutrition";
  readTime: string;
  legacySource: LegacySource;
}

export const CARE_RESOURCES: CareResource[] = [
  {
    slug: "new-dog-checklist",
    title: "New Dog Checklist",
    summary: "Essentials for welcoming a native Deshi rescue dog or puppy in Bangladesh.",
    species: "dog",
    category: "Guide",
    readTime: "6 min",
    legacySource: "kuttawaala",
  },
  {
    slug: "desi-dog-diet-guide",
    title: "Desi Dog Diet Guide",
    summary: "Safe home-cooked meals, portion basics, and foods to avoid for street dogs.",
    species: "dog",
    category: "Nutrition",
    readTime: "7 min",
    legacySource: "kuttawaala",
  },
  {
    slug: "emergency-vet-list",
    title: "Emergency Vet List",
    summary: "Quick reference for 24/7 emergency veterinary clinics and DLS 16358.",
    species: "all",
    category: "Directory",
    readTime: "Always updated",
    legacySource: "kuttawaala",
  },
  {
    slug: "new-kitten-checklist",
    title: "New Kitten Checklist",
    summary: "Window netting, litter training, vaccinations, and first-week care in Dhaka.",
    species: "cat",
    category: "Guide",
    readTime: "6 min",
    legacySource: "catwaala",
  },
  {
    slug: "cat-nutrition-guide",
    title: "Cat Nutrition & Toxicity Guide",
    summary: "Why milk is risky, toxic human foods, and trusted cat food options in Bangladesh.",
    species: "cat",
    category: "Nutrition",
    readTime: "7 min",
    legacySource: "catwaala",
  },
  {
    slug: "local-vet-directory",
    title: "64-District Vet Directory Guide",
    summary: "How to reach private clinics, teaching hospitals, and district livestock officers.",
    species: "all",
    category: "Directory",
    readTime: "Always updated",
    legacySource: "catwaala",
  },
];
