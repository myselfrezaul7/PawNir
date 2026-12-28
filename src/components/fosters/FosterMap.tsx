"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { FosterHome } from "@/data/fosters";

export function FosterMap({ fosters }: { fosters: FosterHome[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let mapInstance: import("leaflet").Map | null = null;

    void (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;

      mapInstance = L.map(containerRef.current, {
        center: [23.8103, 90.4125],
        zoom: 7,
        scrollWheelZoom: false,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 18,
      }).addTo(mapInstance);

      const bounds: Array<[number, number]> = [];
      for (const item of fosters) {
        if (!Number.isFinite(item.lat) || !Number.isFinite(item.lng)) continue;
        bounds.push([item.lat, item.lng]);
        const color =
          item.category === "shelter"
            ? "#e11d48"
            : item.category === "boarding"
              ? "#d97706"
              : "#059669";

        const marker = L.circleMarker([item.lat, item.lng], {
          radius: 8,
          color: "#ffffff",
          weight: 2,
          fillColor: color,
          fillOpacity: 0.92,
        }).addTo(mapInstance);

        const safeName = item.name.replace(/[&<>"']/g, "");
        const safeArea = `${item.area}, ${item.city}`.replace(/[&<>"']/g, "");
        const phoneLine = item.phone
          ? `<p style="margin-top:4px;font-weight:600">${item.phone.replace(/[&<>"']/g, "")}</p>`
          : "";
        marker.bindPopup(
          `<div><strong>${safeName}</strong><p style="margin-top:2px;opacity:.75">${safeArea}</p>${phoneLine}<a href="${item.googleMapsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:6px;text-decoration:underline;font-weight:600">Open in Google Maps</a></div>`,
        );
      }

      if (bounds.length > 0) {
        mapInstance.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 });
      }
    })();

    return () => {
      cancelled = true;
      mapInstance?.remove();
    };
  }, [fosters]);

  return (
    <div
      ref={containerRef}
      className="vet-map h-[400px] w-full overflow-hidden rounded-3xl border border-border/80 sm:h-[520px]"
      aria-label="Interactive map of fosters and animal shelters across Bangladesh"
    />
  );
}
