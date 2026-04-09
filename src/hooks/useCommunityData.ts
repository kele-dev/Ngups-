"use client";

import { useState, useCallback, useEffect } from "react";

// ----- Types -----

export interface CommunityRatingEntry {
  shopId: string;
  wifiScore: number;   // 1-5
  powerScore: number;  // 1-5
  comfortScore: number; // 1-5
  timestamp: number;
}

export interface VibeReport {
  id: string;
  shopId: string;
  crowd: "sepi" | "rame" | "penuh";
  wifiStatus: "lancar" | "lemot" | "mati";
  note: string;
  timestamp: number;
}

export interface AggregatedRating {
  wifiAvg: number;
  powerAvg: number;
  comfortAvg: number;
  totalRatings: number;
}

export interface ActiveVibe {
  crowd: "sepi" | "rame" | "penuh";
  wifiStatus: "lancar" | "lemot" | "mati";
  recentReports: VibeReport[];
  minutesAgo: number;
  reporterCount: number;
}

// ----- Constants -----

const RATINGS_KEY = "ngups-community-ratings";
const VIBES_KEY = "ngups-community-vibes";
const VIBE_EXPIRY_MS = 2 * 60 * 60 * 1000; // 2 hours

// ----- Hook -----

export function useCommunityData() {
  const [ratings, setRatings] = useState<CommunityRatingEntry[]>([]);
  const [vibes, setVibes] = useState<VibeReport[]>([]);

  // Load from localStorage
  useEffect(() => {
    try {
      const savedRatings = localStorage.getItem(RATINGS_KEY);
      if (savedRatings) setRatings(JSON.parse(savedRatings));
    } catch { /* noop */ }
    try {
      const savedVibes = localStorage.getItem(VIBES_KEY);
      if (savedVibes) setVibes(JSON.parse(savedVibes));
    } catch { /* noop */ }
  }, []);

  // Save ratings
  useEffect(() => {
    if (ratings.length > 0) {
      localStorage.setItem(RATINGS_KEY, JSON.stringify(ratings));
    }
  }, [ratings]);

  // Save vibes
  useEffect(() => {
    if (vibes.length > 0) {
      localStorage.setItem(VIBES_KEY, JSON.stringify(vibes));
    }
  }, [vibes]);

  // Submit a rating
  const submitRating = useCallback(
    (shopId: string, wifi: number, power: number, comfort: number) => {
      const entry: CommunityRatingEntry = {
        shopId,
        wifiScore: wifi,
        powerScore: power,
        comfortScore: comfort,
        timestamp: Date.now(),
      };
      setRatings((prev) => [...prev, entry]);
    },
    []
  );

  // Submit a vibe report
  const submitVibe = useCallback(
    (shopId: string, crowd: VibeReport["crowd"], wifiStatus: VibeReport["wifiStatus"], note: string) => {
      const report: VibeReport = {
        id: `${shopId}-${Date.now()}`,
        shopId,
        crowd,
        wifiStatus,
        note,
        timestamp: Date.now(),
      };
      setVibes((prev) => [...prev, report]);
    },
    []
  );

  // Get aggregated ratings for a shop
  const getRatings = useCallback(
    (shopId: string): AggregatedRating | null => {
      const shopRatings = ratings.filter((r) => r.shopId === shopId);
      if (shopRatings.length === 0) return null;

      const total = shopRatings.length;
      const wifiAvg = shopRatings.reduce((sum, r) => sum + r.wifiScore, 0) / total;
      const powerAvg = shopRatings.reduce((sum, r) => sum + r.powerScore, 0) / total;
      const comfortAvg = shopRatings.reduce((sum, r) => sum + r.comfortScore, 0) / total;

      return {
        wifiAvg: Math.round(wifiAvg * 10) / 10,
        powerAvg: Math.round(powerAvg * 10) / 10,
        comfortAvg: Math.round(comfortAvg * 10) / 10,
        totalRatings: total,
      };
    },
    [ratings]
  );

  // Get active vibe for a shop
  const getActiveVibe = useCallback(
    (shopId: string): ActiveVibe | null => {
      const now = Date.now();
      const activeReports = vibes
        .filter((v) => v.shopId === shopId && now - v.timestamp < VIBE_EXPIRY_MS)
        .sort((a, b) => b.timestamp - a.timestamp);

      if (activeReports.length === 0) return null;

      const latest = activeReports[0];
      const minutesAgo = Math.round((now - latest.timestamp) / 60000);

      // Most common crowd status from recent reports
      const crowdCounts: Record<string, number> = {};
      activeReports.forEach((r) => {
        crowdCounts[r.crowd] = (crowdCounts[r.crowd] || 0) + 1;
      });
      const dominantCrowd = Object.entries(crowdCounts).sort(
        (a, b) => b[1] - a[1]
      )[0][0] as VibeReport["crowd"];

      return {
        crowd: dominantCrowd,
        wifiStatus: latest.wifiStatus,
        recentReports: activeReports.slice(0, 5),
        minutesAgo,
        reporterCount: activeReports.length,
      };
    },
    [vibes]
  );

  // Get all active vibes (for use in shop cards)
  const getAllActiveVibes = useCallback((): Record<string, ActiveVibe> => {
    const result: Record<string, ActiveVibe> = {};
    const shopIds = [...new Set(vibes.map((v) => v.shopId))];
    shopIds.forEach((id) => {
      const vibe = getActiveVibe(id);
      if (vibe) result[id] = vibe;
    });
    return result;
  }, [vibes, getActiveVibe]);

  // Get all ratings map
  const getAllRatings = useCallback((): Record<string, AggregatedRating> => {
    const result: Record<string, AggregatedRating> = {};
    const shopIds = [...new Set(ratings.map((r) => r.shopId))];
    shopIds.forEach((id) => {
      const rating = getRatings(id);
      if (rating) result[id] = rating;
    });
    return result;
  }, [ratings, getRatings]);

  return {
    submitRating,
    submitVibe,
    getRatings,
    getActiveVibe,
    getAllActiveVibes,
    getAllRatings,
  };
}
