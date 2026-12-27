// Approximate district-center coordinates for the 64 districts of Bangladesh.
// Source: open-admin-data/bangladesh-administrative-divisions (CC-BY-4.0), district geo centers.
// These are district-level approximations only and must never be presented as exact clinic GPS pins.

export interface DistrictCoordinates {
  lat: number;
  lng: number;
}

export const DISTRICT_COORDINATES: Record<string, DistrictCoordinates> = {
  Bagerhat: { lat: 22.329, lng: 89.744 },
  Bandarban: { lat: 21.805, lng: 92.365 },
  Barguna: { lat: 22.128, lng: 90.11 },
  Barishal: { lat: 22.819, lng: 90.369 },
  Bhola: { lat: 22.31, lng: 90.764 },
  Bogura: { lat: 24.824, lng: 89.38 },
  Brahmanbaria: { lat: 23.953, lng: 91.083 },
  Chandpur: { lat: 23.261, lng: 90.749 },
  Chapainawabganj: { lat: 24.716, lng: 88.264 },
  Chattogram: { lat: 22.447, lng: 91.819 },
  Chuadanga: { lat: 23.609, lng: 88.849 },
  "Cox's Bazar": { lat: 21.476, lng: 92.063 },
  Cumilla: { lat: 23.437, lng: 91.033 },
  Dhaka: { lat: 23.788, lng: 90.251 },
  Dinajpur: { lat: 25.63, lng: 88.786 },
  Faridpur: { lat: 23.478, lng: 89.836 },
  Feni: { lat: 22.995, lng: 91.412 },
  Gaibandha: { lat: 25.298, lng: 89.505 },
  Gazipur: { lat: 24.099, lng: 90.446 },
  Gopalganj: { lat: 23.105, lng: 89.899 },
  Habiganj: { lat: 24.369, lng: 91.432 },
  Jamalpur: { lat: 24.977, lng: 89.847 },
  Jashore: { lat: 23.089, lng: 89.175 },
  Jhalokati: { lat: 22.572, lng: 90.182 },
  Jhenaidah: { lat: 23.488, lng: 89.087 },
  Joypurhat: { lat: 25.093, lng: 89.084 },
  Khagrachhari: { lat: 23.172, lng: 91.956 },
  Khulna: { lat: 22.366, lng: 89.453 },
  Kishoreganj: { lat: 24.378, lng: 90.943 },
  Kurigram: { lat: 25.79, lng: 89.695 },
  Kushtia: { lat: 23.926, lng: 89.018 },
  Lakshmipur: { lat: 22.851, lng: 90.854 },
  Lalmonirhat: { lat: 26.063, lng: 89.237 },
  Madaripur: { lat: 23.222, lng: 90.166 },
  Magura: { lat: 23.444, lng: 89.433 },
  Manikganj: { lat: 23.841, lng: 89.951 },
  Meherpur: { lat: 23.794, lng: 88.707 },
  Moulvibazar: { lat: 24.481, lng: 91.916 },
  Munshiganj: { lat: 23.526, lng: 90.416 },
  Mymensingh: { lat: 24.699, lng: 90.43 },
  Naogaon: { lat: 24.9, lng: 88.752 },
  Narail: { lat: 23.131, lng: 89.578 },
  Narayanganj: { lat: 23.724, lng: 90.578 },
  Narsingdi: { lat: 24.003, lng: 90.774 },
  Natore: { lat: 24.381, lng: 89.087 },
  Netrokona: { lat: 24.871, lng: 90.845 },
  Nilphamari: { lat: 26.026, lng: 88.93 },
  Noakhali: { lat: 22.658, lng: 91.129 },
  Pabna: { lat: 24.053, lng: 89.386 },
  Panchagarh: { lat: 26.285, lng: 88.579 },
  Patuakhali: { lat: 22.165, lng: 90.407 },
  Pirojpur: { lat: 22.532, lng: 89.992 },
  Rajbari: { lat: 23.729, lng: 89.561 },
  Rajshahi: { lat: 24.468, lng: 88.651 },
  Rangamati: { lat: 22.825, lng: 92.281 },
  Rangpur: { lat: 25.651, lng: 89.237 },
  Satkhira: { lat: 22.308, lng: 89.143 },
  Shariatpur: { lat: 23.245, lng: 90.415 },
  Sherpur: { lat: 25.083, lng: 90.075 },
  Sirajganj: { lat: 24.392, lng: 89.601 },
  Sunamganj: { lat: 24.94, lng: 91.346 },
  Sylhet: { lat: 24.92, lng: 91.988 },
  Tangail: { lat: 24.358, lng: 90.0 },
  Thakurgaon: { lat: 25.99, lng: 88.345 },
};

export const BANGLADESH_MAP_CENTER: [number, number] = [23.685, 90.3563];

// South-west and north-east corners covering all 64 districts.
export const BANGLADESH_MAP_BOUNDS: [[number, number], [number, number]] = [
  [20.5, 88.0],
  [26.8, 92.8],
];

export function getDistrictCoordinates(district: string): DistrictCoordinates | null {
  return DISTRICT_COORDINATES[district] ?? null;
}
