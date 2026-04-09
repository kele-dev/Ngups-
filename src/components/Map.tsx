"use client";

import { useEffect, useRef, useCallback } from "react";
import maplibregl from "maplibre-gl";
import type { CoffeeShop } from "@/lib/types";
import { CROWD_CONFIGS } from "@/lib/utils";

interface MapViewProps {
  shops: CoffeeShop[];
  center: [number, number];
  userLocation: [number, number] | null;
  onSelectShop: (shop: CoffeeShop) => void;
}

export default function MapView({ shops, center, userLocation, onSelectShop }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const userMarkerRef = useRef<maplibregl.Marker | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);

  // Initialize map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          "carto-voyager": {
            type: "raster",
            tiles: [
              "https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png",
              "https://b.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png",
              "https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png",
            ],
            tileSize: 256,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
          },
        },
        layers: [
          {
            id: "carto-voyager-layer",
            type: "raster",
            source: "carto-voyager",
            minzoom: 0,
            maxzoom: 20,
          },
        ],
      },
      center: [center[1], center[0]], // MapLibre uses [lng, lat]
      zoom: 14,
      attributionControl: false,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Fly to center when it changes
  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.flyTo({
      center: [center[1], center[0]],
      duration: 1000,
    });
  }, [center]);

  // Update markers when shops change
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear existing markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    shops.forEach((shop) => {
      const hasPromo = shop.promos.length > 0;

      // Create marker element
      const el = document.createElement("div");
      el.className = `coffee-marker crowd-${shop.crowd} ${hasPromo ? "has-promo" : ""}`;
      el.innerHTML = '<div class="coffee-marker-inner">☕</div>';

      // Create popup content — Light theme
      const crowdCfg = CROWD_CONFIGS[shop.crowd];

      const popupHTML = `
        <div style="padding: 16px;">
          <div style="font-weight: 700; font-size: 14px; margin-bottom: 4px; color: #2A1A0E; font-family: var(--font-grotesk), system-ui">${shop.name}</div>
          <div style="font-size: 12px; color: #8B5E3C; margin-bottom: 8px;">${shop.address}</div>
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
            <span style="font-size: 12px; font-weight: 600; color: #E8920A">⭐ ${shop.rating} <span style="color: #A0714A; font-weight: 400">(${shop.reviewCount})</span></span>
            <span style="font-size: 10px; padding: 2px 8px; border-radius: 99px; font-weight: 600; background: ${crowdCfg.color}12; color: ${crowdCfg.color}">${crowdCfg.emoji} ${crowdCfg.label}</span>
          </div>
          ${hasPromo ? `<div style="font-size: 11px; font-weight: 600; padding: 6px; border-radius: 8px; margin-top: 4px; background: rgba(220,38,38,0.06); color: #DC2626">🔥 ${shop.promos[0].title}</div>` : ""}
          <button onclick="window.__ngups_select_shop__('${shop.id}')" style="display: block; width: 100%; margin-top: 8px; padding: 8px; text-align: center; font-size: 12px; font-weight: 600; border-radius: 8px; color: white; background: linear-gradient(135deg, #8B5E3C, #6B4226); border: none; cursor: pointer">Lihat Detail</button>
        </div>
      `;

      const popup = new maplibregl.Popup({
        offset: 25,
        closeButton: true,
        maxWidth: "280px",
      }).setHTML(popupHTML);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([shop.coordinates[1], shop.coordinates[0]])
        .setPopup(popup)
        .addTo(mapRef.current!);

      markersRef.current.push(marker);
    });
  }, [shops]);

  // Global handler for popup button clicks
  useEffect(() => {
    (window as unknown as Record<string, unknown>).__ngups_select_shop__ = (shopId: string) => {
      const shop = shops.find((s) => s.id === shopId);
      if (shop) {
        // Close any open popup
        markersRef.current.forEach((m) => {
          const p = m.getPopup();
          if (p && p.isOpen()) p.remove();
        });
        onSelectShop(shop);
      }
    };

    return () => {
      delete (window as unknown as Record<string, unknown>).__ngups_select_shop__;
    };
  }, [shops, onSelectShop]);

  // User location marker
  useEffect(() => {
    if (!mapRef.current || !userLocation) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.setLngLat([userLocation[1], userLocation[0]]);
    } else {
      const el = document.createElement("div");
      el.className = "user-location-marker";

      userMarkerRef.current = new maplibregl.Marker({ element: el })
        .setLngLat([userLocation[1], userLocation[0]])
        .addTo(mapRef.current);
    }
  }, [userLocation]);

  return (
    <div ref={containerRef} className="w-full h-full" id="map-container" />
  );
}
