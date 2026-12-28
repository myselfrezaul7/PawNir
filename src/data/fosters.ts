import fostersJson from "../../data/fosters.json";
import reviewsJson from "../../data/reviews.json";
import { type BangladeshDivision } from "./vets";

export type FosterCategory = "shelter" | "foster" | "boarding";

export interface FosterHome {
  id: string;
  name: string;
  category: FosterCategory;
  area: string;
  city: string;
  division: BangladeshDivision;
  address: string;
  species: string[];
  capacity: string;
  hours: string;
  description: string;
  verified: boolean;
  phone?: string;
  googleRating?: number;
  googleReviewCount?: number;
  tags: string[];
  lat: number;
  lng: number;
  mapQuery: string;
  googleMapsUrl: string;
  averageRating: number | null;
  reviewCount: number;
}

export const FOSTER_DIVISIONS: BangladeshDivision[] = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Rangpur",
  "Mymensingh",
];

type RawFoster = {
  id: string;
  name: string;
  category?: string;
  area: string;
  city: string;
  division?: string;
  address?: string;
  species: string[];
  capacity: string;
  hours: string;
  description: string;
  verified: boolean;
  phone?: string;
  googleRating?: number;
  googleReviewCount?: number;
  tags?: string[];
  lat: number;
  lng: number;
  mapQuery: string;
};

export const FOSTERS: FosterHome[] = (fostersJson as RawFoster[]).map((f) => {
  const verifiedReviews = reviewsJson.filter(
    (r) => r.fosterId === f.id && r.status === "published",
  );
  const localAvg =
    verifiedReviews.length > 0
      ? Number(
          (
            verifiedReviews.reduce((acc, r) => acc + Number(r.rating || 0), 0) /
            verifiedReviews.length
          ).toFixed(1),
        )
      : null;

  const category: FosterCategory =
    f.category === "shelter" ? "shelter" : f.category === "boarding" ? "boarding" : "foster";

  const division = (FOSTER_DIVISIONS.includes(f.division as BangladeshDivision)
    ? f.division
    : "Dhaka") as BangladeshDivision;

  return {
    id: f.id,
    name: f.name,
    category,
    area: f.area,
    city: f.city,
    division,
    address: f.address || `${f.area}, ${f.city}`,
    species: f.species,
    capacity: f.capacity,
    hours: f.hours,
    description: f.description,
    verified: Boolean(f.verified),
    phone: f.phone,
    googleRating: f.googleRating,
    googleReviewCount: f.googleReviewCount,
    tags: Array.isArray(f.tags) ? f.tags : [],
    lat: f.lat,
    lng: f.lng,
    mapQuery: f.mapQuery,
    googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      f.mapQuery || `${f.name} ${f.area} ${f.city}`,
    )}`,
    averageRating: localAvg ?? f.googleRating ?? null,
    reviewCount: verifiedReviews.length > 0 ? verifiedReviews.length : f.googleReviewCount ?? 0,
  };
});

export const FOSTER_STATS = {
  total: FOSTERS.length,
  sheltersCount: FOSTERS.filter((f) => f.category === "shelter").length,
  fostersCount: FOSTERS.filter((f) => f.category !== "shelter").length,
  divisionsCovered: new Set(FOSTERS.map((f) => f.division)).size,
  divisionCounts: FOSTER_DIVISIONS.reduce(
    (acc, div) => {
      acc[div] = FOSTERS.filter((f) => f.division === div).length;
      return acc;
    },
    {} as Record<BangladeshDivision, number>,
  ),
};
