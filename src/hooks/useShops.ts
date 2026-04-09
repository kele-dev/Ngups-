"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import coffeeShops from "@/data/coffeeShops";
import { calculateDistance, PONTIANAK_CENTER } from "@/lib/utils";
import type { CoffeeShop, ShopMode, CrowdStatus } from "@/lib/types";

export type SortOption = "distance" | "rating" | "price";

export function useShops(userLocation: [number, number] | null) {
  const [activeMode, setActiveMode] = useState<ShopMode | null>(null);
  const [crowdFilter, setCrowdFilter] = useState<CrowdStatus | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedShop, setSelectedShop] = useState<CoffeeShop | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [googleShops, setGoogleShops] = useState<CoffeeShop[] | null>(null);
  const [dataSource, setDataSource] = useState<"loading" | "google" | "mock">("loading");
  const [openNowFilter, setOpenNowFilter] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("distance");
  const fetchedRef = useRef(false);

  // Load bookmarks from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("ngups-bookmarks");
      if (saved) setBookmarks(JSON.parse(saved));
    } catch { /* noop */ }
  }, []);

  // Save bookmarks
  useEffect(() => {
    localStorage.setItem("ngups-bookmarks", JSON.stringify(bookmarks));
  }, [bookmarks]);

  // Fetch from Google Places API
  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    const ref = userLocation || PONTIANAK_CENTER;

    async function fetchPlaces() {
      try {
        const res = await fetch(
          `/api/places?lat=${ref[0]}&lng=${ref[1]}&radius=5000`
        );

        if (!res.ok) {
          console.warn("Google Places API error, using mock data");
          setDataSource("mock");
          return;
        }

        const data = await res.json();

        if (data.shops && data.shops.length > 0) {
          setGoogleShops(data.shops as CoffeeShop[]);
          setDataSource("google");
        } else {
          console.warn("No Google Places results, using mock data");
          setDataSource("mock");
        }
      } catch (err) {
        console.warn("Failed to fetch places, using mock data:", err);
        setDataSource("mock");
      }
    }

    fetchPlaces();
  }, [userLocation]);

  // Compute distances and filter/sort
  const shops = useMemo(() => {
    const ref = userLocation || PONTIANAK_CENTER;
    const source = googleShops || coffeeShops;

    let result = source.map((shop) => ({
      ...shop,
      distance: calculateDistance(ref[0], ref[1], shop.coordinates[0], shop.coordinates[1]),
    }));

    // Open now filter
    if (openNowFilter) {
      result = result.filter((s) => s.openNow === true);
    }

    // Mode filter
    if (activeMode) {
      result = result.filter((s) => s.modes.includes(activeMode));
    }

    // Crowd filter
    if (crowdFilter) {
      result = result.filter((s) => s.crowd === crowdFilter);
    }

    // Search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.address.toLowerCase().includes(q) ||
          s.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    // Sort
    switch (sortBy) {
      case "distance":
        result.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
        break;
      case "rating":
        result.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
        break;
      case "price": {
        const priceOrder: Record<string, number> = { Gratis: 0, $: 1, $$: 2, $$$: 3, $$$$: 4 };
        result.sort((a, b) => (priceOrder[a.priceRange] ?? 2) - (priceOrder[b.priceRange] ?? 2));
        break;
      }
    }

    return result;
  }, [userLocation, activeMode, crowdFilter, searchQuery, googleShops, openNowFilter, sortBy]);

  const selectShop = useCallback((shop: CoffeeShop) => {
    setSelectedShop(shop);
    setShowDetail(true);
  }, []);

  const closeDetail = useCallback(() => {
    setShowDetail(false);
    setTimeout(() => setSelectedShop(null), 400);
  }, []);

  const toggleBookmark = useCallback((shopId: string) => {
    setBookmarks((prev) =>
      prev.includes(shopId) ? prev.filter((id) => id !== shopId) : [...prev, shopId]
    );
  }, []);

  const toggleMode = useCallback((mode: ShopMode) => {
    setActiveMode((prev) => (prev === mode ? null : mode));
  }, []);

  const toggleCrowd = useCallback((crowd: CrowdStatus) => {
    setCrowdFilter((prev) => (prev === crowd ? null : crowd));
  }, []);

  const toggleOpenNow = useCallback(() => {
    setOpenNowFilter((prev) => !prev);
  }, []);

  return {
    shops,
    activeMode,
    crowdFilter,
    searchQuery,
    selectedShop,
    showDetail,
    bookmarks,
    dataSource,
    openNowFilter,
    sortBy,
    setSearchQuery,
    selectShop,
    closeDetail,
    toggleBookmark,
    toggleMode,
    toggleCrowd,
    toggleOpenNow,
    setSortBy,
  };
}
