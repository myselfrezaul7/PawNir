"use client";

import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import { MarkerClusterGroup } from "leaflet.markercluster";
import "leaflet/dist/leaflet.css";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  BANGLADESH_MAP_BOUNDS,
  BANGLADESH_MAP_CENTER,
  getDistrictCoordinates,
  type DistrictCoordinates,
} from "@/data/district-coordinates";
import type { VetClinic } from "@/data/vets";
import type { TranslationDict } from "@/i18n/en";

export interface VetMapProps {
  vets: VetClinic[];
  onBook?: (vetId: string) => void;
}

const INITIAL_ZOOM = 7;
const MIN_ZOOM = 6;
const MAX_ZOOM = 18;
const FIT_BOUNDS_MAX_ZOOM = 10;

type BookHandler = (vetId: string) => void;

// leaflet.markercluster@2 types target Leaflet 2 (3 generic args on FeatureGroup),
// while @types/leaflet@1.9 only declares one. Re-compose the FeatureGroup half locally.
type VetMarkerClusterGroup = MarkerClusterGroup & L.FeatureGroup;

function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function createPinIcon(bookable: boolean): L.DivIcon {
  const pin = createElement(
    "span",
    bookable
      ? "flex size-11 items-center justify-center rounded-full border-[3px] border-white bg-amber-700 text-white shadow-md ring-1 ring-black/35"
      : "flex size-11 items-center justify-center rounded-full border-[3px] border-white bg-emerald-700 text-white shadow-md ring-1 ring-black/35",
  );
  pin.appendChild(createElement("span", "size-2.5 rounded-full bg-white"));
  return L.divIcon({
    html: pin,
    className: "vet-map-pin",
    iconSize: L.point(44, 44),
    iconAnchor: L.point(22, 22),
    popupAnchor: L.point(0, -20),
  });
}

function createClusterIcon(count: number): L.DivIcon {
  const bubble = createElement(
    "span",
    "flex size-11 items-center justify-center rounded-full bg-emerald-700 text-sm font-bold leading-none text-white shadow-md ring-2 ring-white dark:bg-emerald-400 dark:text-emerald-950",
    count > 999 ? "999+" : String(count),
  );
  return L.divIcon({
    html: bubble,
    className: "vet-map-cluster",
    iconSize: L.point(44, 44),
  });
}

function createPopupContent(
  vet: VetClinic,
  t: TranslationDict,
  onBookClick: (() => void) | null,
): HTMLElement {
  const root = createElement(
    "div",
    "w-[232px] max-w-full space-y-2 pr-7 text-left text-foreground",
  );

  const header = createElement("div", "space-y-1");
  if (vet.bookable) {
    header.appendChild(
      createElement(
        "span",
        "inline-flex items-center rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300",
        t.vetsDirectory.mapBookable,
      ),
    );
  }
  header.appendChild(
    createElement(
      "h3",
      "break-words text-sm font-bold leading-snug text-foreground",
      vet.name,
    ),
  );
  root.appendChild(header);

  if (vet.address) {
    root.appendChild(
      createElement("p", "text-xs leading-snug text-muted-foreground", vet.address),
    );
  }

  const metaParts = [vet.district, vet.hours].filter(Boolean);
  if (metaParts.length > 0) {
    root.appendChild(
      createElement(
        "p",
        "text-xs font-medium leading-snug text-foreground",
        metaParts.join(" · "),
      ),
    );
  }

  const phoneRow = createElement("p", "text-xs");
  const dialNumber = (vet.usesHelpline ? "16358" : vet.phone).replace(/[^\d+]/g, "");
  const phoneLink = createElement(
    "a",
    "inline-flex min-h-11 items-center text-sm font-semibold underline decoration-emerald-600 decoration-2 underline-offset-2",
    vet.usesHelpline ? "16358 (DLS Helpline)" : vet.phone,
  );
  phoneLink.href = `tel:${dialNumber}`;
  phoneRow.appendChild(phoneLink);
  root.appendChild(phoneRow);

  root.appendChild(
    createElement(
      "p",
      "text-[11px] leading-snug text-muted-foreground",
      `≈ ${t.vetsDirectory.approximateLocation}`,
    ),
  );

  const actions = createElement("div", "flex flex-wrap items-center gap-2 pt-1");
  let hasAction = false;

  if (vet.mapUrl.startsWith("https://")) {
    const mapLink = createElement(
      "a",
      "inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted",
      t.vetsDirectory.openInMaps,
    );
    mapLink.href = vet.mapUrl;
    mapLink.target = "_blank";
    mapLink.rel = "noopener noreferrer";
    actions.appendChild(mapLink);
    hasAction = true;
  }

  if (onBookClick) {
    const bookButton = createElement(
      "button",
      "inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-700 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-800",
      t.booking.open,
    );
    bookButton.type = "button";
    bookButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      onBookClick();
    });
    actions.appendChild(bookButton);
    hasAction = true;
  }

  if (hasAction) root.appendChild(actions);
  return root;
}

export function VetMap({ vets, onBook }: VetMapProps) {
  const { t, locale } = useLanguage();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const onBookRef = useRef<BookHandler | undefined>(onBook);

  useEffect(() => {
    onBookRef.current = onBook;
  }, [onBook]);

  const located = useMemo(() => {
    const items: { vet: VetClinic; coords: DistrictCoordinates }[] = [];
    for (const vet of vets) {
      const coords = getDistrictCoordinates(vet.district);
      if (coords) items.push({ vet, coords });
    }
    return items;
  }, [vets]);

  const skippedCount = vets.length - located.length;
  const hasOnBook = Boolean(onBook);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: BANGLADESH_MAP_CENTER,
      zoom: INITIAL_ZOOM,
      minZoom: MIN_ZOOM,
      maxZoom: MAX_ZOOM,
      scrollWheelZoom: false,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    let rafId: number | null = window.requestAnimationFrame(() => {
      rafId = null;
      if (mapRef.current === map) map.invalidateSize();
    });

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (mapRef.current === map) map.invalidateSize();
          })
        : null;
    resizeObserver?.observe(container);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      mapRef.current = null;
      map.remove();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const group = new MarkerClusterGroup({
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      zoomToBoundsOnClick: true,
      maxClusterRadius: 55,
      clusterLabel: (cluster) =>
        `${cluster.getChildCount()} — ${t.vetsDirectory.mapAria}`,
      iconCreateFunction: (cluster) => createClusterIcon(cluster.getChildCount()),
    }) as VetMarkerClusterGroup;

    const markers: L.Marker[] = [];
    for (const { vet, coords } of located) {
      const onBookClick =
        vet.bookable && hasOnBook
          ? () => {
              map.closePopup();
              onBookRef.current?.(vet.id);
            }
          : null;

      const marker = L.marker([coords.lat, coords.lng], {
        icon: createPinIcon(vet.bookable),
        keyboard: true,
        title: `${vet.name} — ${vet.district}`,
        alt: vet.name,
        riseOnHover: true,
      });
      marker.bindPopup(createPopupContent(vet, t, onBookClick), {
        maxWidth: 280,
        minWidth: 220,
        autoPanPadding: [24, 24],
      });
      markers.push(marker);
    }

    group.addLayers(markers);

    if (markers.length > 0) {
      group.addTo(map);
      map.fitBounds(group.getBounds(), {
        padding: [24, 24],
        maxZoom: FIT_BOUNDS_MAX_ZOOM,
      });
    } else {
      map.fitBounds(L.latLngBounds(BANGLADESH_MAP_BOUNDS), {
        padding: [24, 24],
      });
    }

    return () => {
      if (map.hasLayer(group)) map.removeLayer(group);
      group.clearLayers();
    };
  }, [located, t, hasOnBook]);

  const countLabel =
    locale === "bn"
      ? `${located.length}টি ক্লিনিক দেখানো হচ্ছে`
      : `${located.length} ${located.length === 1 ? "clinic" : "clinics"} shown`;

  return (
    <div className="min-w-0 space-y-2">
      <div className="relative min-w-0">
        <div
          ref={containerRef}
          role="region"
          aria-label={t.vetsDirectory.mapAria}
          className="vet-map isolate z-0 h-[420px] w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-muted sm:h-[560px]"
        />
        {vets.length === 0 && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-surface/85 p-6 text-center">
            <p role="status" className="max-w-xs text-sm font-medium text-foreground">
              {t.vetsDirectory.mapEmpty}
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <p className="text-xs leading-relaxed text-muted-foreground">
          {t.vetsDirectory.mapNote}
        </p>
        <p className="shrink-0 text-xs font-medium text-muted-foreground">{countLabel}</p>
      </div>

      {skippedCount > 0 && (
        <p className="text-xs leading-relaxed text-amber-700 dark:text-amber-300">
          {locale === "bn"
            ? `${skippedCount}টি ক্লিনিকের জেলার স্থানাঙ্ক পাওয়া যায়নি, তাই সেগুলো মানচিত্রে দেখানো হয়নি।`
            : `${skippedCount} clinic${skippedCount === 1 ? "" : "s"} could not be mapped because district coordinates are unavailable.`}
        </p>
      )}
    </div>
  );
}
