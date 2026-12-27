import lostReportsJson from "../../data/lost_reports.json";

export interface LostFoundReport {
  id: string;
  type: "lost" | "found" | "injured";
  species: "dog" | "cat" | "other";
  title: string;
  description: string;
  area: string;
  areaKey: string;
  city: string;
  status: "open" | "reunited" | "closed";
  sightingsCount: number;
  createdAt: string;
}

export const LOST_REPORTS: LostFoundReport[] = lostReportsJson.map((r) => ({
  id: r.id,
  type: r.type === "found" ? "found" : r.type === "injured" ? "injured" : "lost",
  species: r.species === "cat" ? "cat" : r.species === "dog" ? "dog" : "other",
  title: r.title,
  description: r.description,
  area: r.area,
  areaKey: r.areaKey,
  city: r.city,
  status: r.status === "reunited" ? "reunited" : r.status === "closed" ? "closed" : "open",
  sightingsCount: Array.isArray(r.sightings) ? r.sightings.length : 0,
  createdAt: r.createdAt,
}));
