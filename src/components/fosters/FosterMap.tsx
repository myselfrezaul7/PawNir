"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { FosterHome } from "@/data/fosters";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#039;";
      default:
        return ch;
    }
  });
}

export function FosterMap({
  fosters,
  focusedFosterId = null,
}: {
  fosters: FosterHome[];
  focusedFosterId?: string | null;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const markersRef = useRef<Map<string, import("leaflet").CircleMarker>>(new Map());
  const fostersByIdRef = useRef<Map<string, FosterHome>>(new Map());

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let mapInstance: import("leaflet").Map | null = null;
    const markerMap = new Map<string, import("leaflet").CircleMarker>();
    const fosterMap = new Map<string, FosterHome>();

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
        fosterMap.set(item.id, item);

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

        const categoryLabel =
          item.category === "shelter"
            ? "Shelter"
            : item.category === "boarding"
              ? "Boarding"
              : "Foster";
        const safeName = escapeHtml(item.name);
        const safeAddress = escapeHtml(item.address || `${item.area}, ${item.city}`);
        const safeHours = escapeHtml(item.hours || "Hours vary — check Maps");
        const safeSpecies = escapeHtml(item.species.join(", "));
        const phoneLine = item.phone
          ? `<p style="margin-top:4px;font-weight:700"><a href="tel:${escapeHtml(item.phone.replace(/[^\d+]/g, ""))}" style="text-decoration:none">${escapeHtml(item.phone)}</a></p>`
          : "";
        const safeMapsLink = item.googleMapsUrl.startsWith("https://")
          ? `<a href="${escapeHtml(item.googleMapsUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:8px;text-decoration:underline;font-weight:700;font-size:12px">Open in Google Maps ↗</a>`
          : "";

        marker.bindPopup(
          `<div style="min-width:190px">
            <span style="display:inline-block;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;opacity:.7">${categoryLabel} · ${escapeHtml(item.division)}</span>
            <p style="margin-top:2px;font-weight:700;font-size:13px">${safeName}</p>
            <p style="margin-top:4px;font-size:12px;opacity:.8">${safeAddress}</p>
            <p style="margin-top:3px;font-size:11px;opacity:.75">${safeHours} · ${safeSpecies}</p>
            ${phoneLine}
            ${safeMapsLink}
          </div>`,
        );

        markerMap.set(item.id, marker);
      }

      mapRef.current = mapInstance;
      markersRef.current = markerMap;
      fostersByIdRef.current = fosterMap;

      if (focusedFosterId && markerMap.has(focusedFosterId) && fosterMap.has(focusedFosterId)) {
        const target = fosterMap.get(focusedFosterId)!;
        const marker = markerMap.get(focusedFosterId)!;
        mapInstance.setView([target.lat, target.lng], 15);
        marker.openPopup();
      } else if (bounds.length > 0) {
        mapInstance.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 });
      }
    })();

    return () => {
      cancelled = true;
      mapRef.current = null;
      markersRef.current.clear();
      fostersByIdRef.current.clear();
      mapInstance?.remove();
    };
    // focusedFosterId is handled cleanly in the effect below without recreating the map
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fosters]);

  useEffect(() => {
    if (!focusedFosterId || !mapRef.current) return;
    const marker = markersRef.current.get(focusedFosterId);
    const target = fostersByIdRef.current.get(focusedFosterId);
    if (!marker || !target) return;
    mapRef.current.flyTo([target.lat, target.lng], 15, { duration: 0.65 });
    marker.openPopup();
  }, [focusedFosterId]);

  return (
    <div
      ref={containerRef}
      className="vet-map h-[420px] w-full overflow-hidden rounded-3xl border border-border/80 sm:h-[540px]"
      aria-label="Interactive map of fosters and animal shelters across Bangladesh"
    />
  );
}
