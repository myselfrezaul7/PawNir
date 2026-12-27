import fostersJson from "../../data/fosters.json";
import reviewsJson from "../../data/reviews.json";

export interface FosterHome {
  id: string;
  name: string;
  area: string;
  city: string;
  species: string[];
  capacity: string;
  hours: string;
  description: string;
  verified: boolean;
  lat: number;
  lng: number;
  mapQuery: string;
  averageRating: number | null;
  reviewCount: number;
}

export const FOSTERS: FosterHome[] = fostersJson.map((f) => {
  const verifiedReviews = reviewsJson.filter(
    (r) => r.fosterId === f.id && r.status === "published",
  );
  const avg =
    verifiedReviews.length > 0
      ? Number(
          (
            verifiedReviews.reduce((acc, r) => acc + Number(r.rating || 0), 0) /
            verifiedReviews.length
          ).toFixed(1),
        )
      : null;
  return {
    id: f.id,
    name: f.name,
    area: f.area,
    city: f.city,
    species: f.species,
    capacity: f.capacity,
    hours: f.hours,
    description: f.description,
    verified: Boolean(f.verified),
    lat: f.lat,
    lng: f.lng,
    mapQuery: f.mapQuery,
    averageRating: avg,
    reviewCount: verifiedReviews.length,
  };
});
