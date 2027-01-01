import adoptionListings from "../../data/adoption_listings.json";
import type { LegacySource } from "./vets";

export type AnimalSpecies = "dog" | "cat" | "rabbit" | "bird";
export type AdoptionStatus = "open" | "adopted" | "fostered";

export interface AnimalProfile {
  id: string;
  name: string;
  species: AnimalSpecies;
  breed: string;
  age: string;
  gender: "Male" | "Female" | "Unknown";
  area: string;
  vaccinated: boolean;
  neutered: boolean;
  indoorOnly: boolean;
  description: string;
  status: AdoptionStatus;
  verified: boolean;
  legacySource: LegacySource;
}

export interface HappyTailStory {
  id: string;
  petName: string;
  species: "dog" | "cat";
  adopter: string;
  quote: string;
  area?: string;
  durationLabel?: string;
  legacySource: LegacySource;
}

function parseSpecies(raw: string): AnimalSpecies {
  if (raw === "cat" || raw === "rabbit" || raw === "bird") return raw;
  return "dog";
}

const seedFromPawNir: AnimalProfile[] = adoptionListings.map((item) => ({
  id: item.id,
  name: item.name,
  species: parseSpecies(item.species),
  breed: item.breed,
  age: item.age,
  gender: item.gender === "Male" || item.gender === "Female" ? item.gender : "Unknown",
  area: item.area,
  vaccinated: Boolean(item.vaccinated),
  neutered: Boolean(item.neutered),
  indoorOnly: Boolean(item.indoorOnly),
  description: item.description,
  status: item.status === "open" ? "open" : "adopted",
  verified: Boolean(item.verified),
  legacySource: "pawnir" as const,
}));

export const ANIMALS: AnimalProfile[] = seedFromPawNir;

export const HAPPY_TAILS: HappyTailStory[] = [
  // Kuttawaala (Dogs)
  {
    id: "story-mimi",
    petName: "Mimi",
    species: "dog",
    adopter: "Nusrat & Family",
    area: "Mirpur, Dhaka",
    quote:
      "Mimi was a tiny, frightened pup when we first brought her home. Now she greets us at the door every evening with a happy little dance!",
    legacySource: "kuttawaala",
  },
  {
    id: "story-billu",
    petName: "Billu",
    species: "dog",
    adopter: "Sabbir",
    area: "Chattogram",
    quote:
      "We found Billu shivering alone on a rainy night. Today he's the first one at the door, tail wagging non-stop!",
    legacySource: "kuttawaala",
  },
  {
    id: "story-motu",
    petName: "Motu",
    species: "dog",
    adopter: "Tania & Arif",
    area: "Uttara, Dhaka",
    quote:
      "Motu arrived as a skinny little pup with big worried eyes. With good food and lots of love, he's grown into the happiest boy on our street!",
    legacySource: "kuttawaala",
  },
  {
    id: "story-lalu",
    petName: "Lalu",
    species: "dog",
    adopter: "Rahim & Family",
    quote:
      "Lalu was a tiny 3-week-old puppy when we brought him home. Now he wiggles his tail with so much joy every morning!",
    legacySource: "kuttawaala",
  },
  {
    id: "story-tomi",
    petName: "Tomi",
    species: "dog",
    adopter: "The Ahmeds",
    area: "Dhanmondi, Dhaka",
    quote:
      "We adopted tiny Tomi from Dhanmondi. He's a sweet 4-week-old baby and so gentle with our kids. Best decision ever!",
    legacySource: "kuttawaala",
  },
  {
    id: "story-sheru",
    petName: "Sheru",
    species: "dog",
    adopter: "Bashir Bhai",
    quote:
      "Sheru was a tiny 2-week-old orphan. Watching him grow into a healthy puppy warms our hearts every day.",
    legacySource: "kuttawaala",
  },
  {
    id: "story-chintu",
    petName: "Chintu",
    species: "dog",
    adopter: "TechStart Dhaka",
    quote:
      "Chintu brings so much joy to our office as a 1-month-old rescue puppy. He's our official Chief Morale Officer!",
    legacySource: "kuttawaala",
  },
  {
    id: "story-shonai",
    petName: "Shonai",
    species: "dog",
    adopter: "The Karim Family",
    area: "Sylhet",
    quote:
      "Shonai used to hide from everyone when he first came home. Now he naps in the sun beside us and follows us from room to room.",
    legacySource: "kuttawaala",
  },
  // Catwaala (Cats)
  {
    id: "story-rani",
    petName: "Rani",
    species: "cat",
    adopter: "Sneha & Tariq",
    durationLabel: "Happy for 2 months",
    quote:
      "Rani was just a 3-week-old tiny kitten when we adopted her. She's brought endless warmth and cute purrs to our home!",
    legacySource: "catwaala",
  },
  {
    id: "story-babu",
    petName: "Babu",
    species: "cat",
    adopter: "The Rahman Family",
    durationLabel: "Happy for 1 month",
    quote:
      "We adopted tiny 4-week-old Babu. Watching him take his first steps around the living room is pure magic!",
    legacySource: "catwaala",
  },
  {
    id: "story-mochi",
    petName: "Mochi",
    species: "cat",
    adopter: "Anika",
    durationLabel: "Happy for 3 months",
    quote:
      "From a tiny helpless newborn kitten to a confident little princess. Adopting her was our best decision.",
    legacySource: "catwaala",
  },
  {
    id: "story-simba",
    petName: "Simba",
    species: "cat",
    adopter: "Kamal",
    durationLabel: "Happy for 2 months",
    quote:
      "Simba is our little 5-week-old miracle. He falls asleep on my shoulder every single evening.",
    legacySource: "catwaala",
  },
  {
    id: "story-mishti",
    petName: "Mishti",
    species: "cat",
    adopter: "Priya",
    durationLabel: "Happy for 1 month",
    quote:
      "She purrs non-stop after her bottle milk! Thank you for helping us rescue this baby angel.",
    legacySource: "catwaala",
  },
];

export const COMMUNITY_BRIDGES = {
  dogs: {
    name: "Kuttawaala Dog Community",
    followers: "80K+ Page Followers · 17K+ Group Members",
    groupUrl: "https://www.facebook.com/groups/721498465956239/",
    pageUrl: "https://www.facebook.com/kuttawaalaa/",
  },
  cats: {
    name: "Catwaala Cat Community",
    followers: "450K+ Community Members",
    groupUrl: "https://www.facebook.com/catwaala/",
    pageUrl: "https://www.facebook.com/catwaala/",
  },
} as const;
