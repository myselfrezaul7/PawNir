"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { LocateFixed } from "lucide-react";

interface LocationPickerProps {
  lat: number;
  lng: number;
  pinned?: boolean;
  onSelect: (lat: number, lng: number) => void;
}

export function LocationPicker({
  lat,
  lng,
  pinned = false,
  onSelect,
}: LocationPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);
  const onSelectRef = useRef(onSelect);
  const [locating, setLocating] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const bangladeshBounds = L.latLngBounds(
      [20.34, 88.01], // Southwest
      [26.64, 92.67], // Northeast
    );

    const map = L.map(el, {
      center: [lat, lng],
      zoom: 12,
      minZoom: 6,
      maxBounds: bangladeshBounds,
      maxBoundsViscosity: 0.9,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);

    const marker = L.circleMarker([lat, lng], {
      radius: 9,
      color: "#ffffff",
      fillColor: "#e11d48",
      fillOpacity: 0.9,
      weight: 2.5,
    }).addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      const nextLat = Number(e.latlng.lat.toFixed(5));
      const nextLng = Number(e.latlng.lng.toFixed(5));
      marker.setLatLng([nextLat, nextLng]);
      setGpsError(null);
      onSelectRef.current(nextLat, nextLng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (markerRef.current && mapRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    }
  }, [lat, lng]);

  const handleLocateMe = () => {
    setGpsError(null);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsError("GPS unavailable — tap the map directly.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(5));
        const nextLng = Number(pos.coords.longitude.toFixed(5));
        markerRef.current?.setLatLng([nextLat, nextLng]);
        mapRef.current?.flyTo([nextLat, nextLng], 15, { duration: 0.6 });
        onSelectRef.current(nextLat, nextLng);
        setLocating(false);
      },
      () => {
        setGpsError("Location denied — tap the map to pin.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  return (
    <div className="relative h-[280px] w-full overflow-hidden rounded-2xl border-2 border-border/80 bg-muted shadow-inner sm:h-[310px]">
      <div
        ref={containerRef}
        aria-label="Tap map to drop pin at rescue location"
        className="vet-map size-full"
      />

      <button
        type="button"
        onClick={handleLocateMe}
        disabled={locating}
        title="Locate Me"
        aria-label="Locate my current GPS position on map"
        className="absolute right-3 top-3 z-[400] inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border/80 bg-background/90 px-3 text-xs font-semibold text-foreground shadow-md backdrop-blur-md transition-colors hover:bg-background disabled:opacity-70"
      >
        <LocateFixed className={`size-4 text-emerald-600 dark:text-emerald-400 ${locating ? "animate-pulse" : ""}`} />
        <span>{locating ? "Locating…" : "Locate Me"}</span>
      </button>

      {!pinned && (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-[400] flex justify-center px-3">
          <div className="rounded-full border border-border/70 bg-background/92 px-4 py-1.5 text-xs font-bold text-foreground shadow-lg backdrop-blur-md">
            Tap map to pin location
          </div>
        </div>
      )}

      {gpsError && (
        <div
          role="status"
          className="absolute left-3 top-3 z-[400] max-w-[65%] rounded-xl border border-amber-500/40 bg-amber-50/95 px-2.5 py-1.5 text-[11px] font-medium text-amber-900 shadow-sm backdrop-blur dark:bg-amber-950/90 dark:text-amber-200"
        >
          {gpsError}
        </div>
      )}
    </div>
  );
}
