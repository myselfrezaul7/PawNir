import type { LegacySource } from "./vets";

export interface QuizOption {
  label: string;
  value: string;
  speciesAffinity: "dog" | "cat" | "either";
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
}

export const MATCHMAKER_QUIZ: QuizQuestion[] = [
  {
    id: "species",
    question: "Who are you hoping to welcome home?",
    options: [
      { label: "A loyal Deshi dog or puppy", value: "dog", speciesAffinity: "dog" },
      { label: "A cozy rescued cat or kitten", value: "cat", speciesAffinity: "cat" },
      { label: "Open to whichever fits my lifestyle", value: "either", speciesAffinity: "either" },
    ],
  },
  {
    id: "home",
    question: "What does your living space look like?",
    options: [
      { label: "Compact apartment with netted windows", value: "flat-netted", speciesAffinity: "cat" },
      { label: "Spacious home or easy outdoor walk access", value: "house-walk", speciesAffinity: "dog" },
      { label: "Shared flat with flexible routines", value: "shared", speciesAffinity: "either" },
    ],
  },
  {
    id: "energy",
    question: "What daily routine feels best?",
    options: [
      { label: "Morning/evening walks & active play", value: "active", speciesAffinity: "dog" },
      { label: "Quiet cuddles & short indoor play", value: "calm", speciesAffinity: "cat" },
      { label: "Moderate energy and gentle companionship", value: "balanced", speciesAffinity: "either" },
    ],
  },
];

export interface MemorialTribute {
  id: string;
  petName: string;
  species: "dog" | "cat";
  years: string;
  message: string;
  legacySource: LegacySource;
}

export const MEMORIAL_SEEDS: MemorialTribute[] = [
  {
    id: "mem-1",
    petName: "Shonai",
    species: "dog",
    years: "Forever Loved",
    message: "In memory of every loyal street guardian who watched over our neighborhoods.",
    legacySource: "kuttawaala",
  },
  {
    id: "mem-2",
    petName: "Mishi",
    species: "cat",
    years: "Forever Loved",
    message: "Soft purrs that stayed in our hearts long after crossing the Rainbow Bridge.",
    legacySource: "catwaala",
  },
];

export interface SponsorSlot {
  id: string;
  placement: "home" | "vets" | "adopt";
  label: string;
  description: string;
  active: boolean;
}

export const SPONSOR_SLOTS: SponsorSlot[] = [
  {
    id: "slot-home",
    placement: "home",
    label: "Sponsor Slot · Open",
    description: "Support Bangladesh's unified animal welfare network while reaching pet families.",
    active: true,
  },
  {
    id: "slot-vets",
    placement: "vets",
    label: "Vet Directory Sponsor · Open",
    description: "Spotlight your clinic, pharmacy, or pet nutrition brand across all 64 districts.",
    active: true,
  },
];
