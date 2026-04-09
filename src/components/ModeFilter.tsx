"use client";

import { MODE_CONFIGS, CROWD_CONFIGS } from "@/lib/utils";
import type { ShopMode, CrowdStatus } from "@/lib/types";
import type { SortOption } from "@/hooks/useShops";

interface ModeFilterProps {
  activeMode: ShopMode | null;
  onModeChange: (mode: ShopMode) => void;
  crowdFilter: CrowdStatus | null;
  onCrowdFilterChange: (crowd: CrowdStatus) => void;
  openNowFilter: boolean;
  onToggleOpenNow: () => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
}

const SORT_OPTIONS: { key: SortOption; emoji: string; label: string }[] = [
  { key: "distance", emoji: "📍", label: "Terdekat" },
  { key: "rating", emoji: "⭐", label: "Rating" },
  { key: "price", emoji: "💰", label: "Termurah" },
];

export default function ModeFilter({
  activeMode,
  onModeChange,
  crowdFilter,
  onCrowdFilterChange,
  openNowFilter,
  onToggleOpenNow,
  sortBy,
  onSortChange,
}: ModeFilterProps) {
  return (
    <div
      className="fixed top-[100px] left-0 right-0 z-40 px-4 flex gap-2 overflow-x-auto scrollbar-hide"
      id="mode-filter"
      style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
    >
      {/* Open Now toggle */}
      <button
        onClick={onToggleOpenNow}
        className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold whitespace-nowrap rounded-full shadow-sm transition-all cursor-pointer shrink-0 active:scale-95 ${
          openNowFilter
            ? "bg-green-600 text-white shadow-[0_4px_16px_rgba(22,163,74,0.3)] border-transparent"
            : "glass glass-hover text-coffee-700"
        }`}
        id="filter-open-now"
      >
        <span className={`w-2 h-2 rounded-full ${openNowFilter ? "bg-white animate-pulse" : "bg-green-500"}`} />
        <span>Buka</span>
      </button>

      {/* Divider */}
      <div className="w-px h-7 bg-coffee-200 shrink-0 self-center" />

      {/* Mode filters */}
      {(Object.entries(MODE_CONFIGS) as [ShopMode, typeof MODE_CONFIGS.nugas][]).map(
        ([key, config]) => (
          <button
            key={key}
            onClick={() => onModeChange(key)}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold whitespace-nowrap rounded-full shadow-sm transition-all cursor-pointer shrink-0 active:scale-95 ${
              activeMode === key
                ? key === "nugas"
                  ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-[0_4px_16px_rgba(79,70,229,0.3)] border-transparent"
                  : key === "nongkrong"
                  ? "bg-gradient-to-r from-amber-500 to-red-500 text-white shadow-[0_4px_16px_rgba(245,158,11,0.3)] border-transparent"
                  : "bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-[0_4px_16px_rgba(236,72,153,0.3)] border-transparent"
                : "glass glass-hover text-coffee-700"
            }`}
            id={`mode-${key}`}
          >
            <span className="text-base">{config.emoji}</span>
            <span>{config.label}</span>
          </button>
        )
      )}

      {/* Divider */}
      <div className="w-px h-7 bg-coffee-200 shrink-0 self-center" />

      {/* Sort options */}
      {SORT_OPTIONS.map((opt) => (
        <button
          key={opt.key}
          onClick={() => onSortChange(opt.key)}
          className={`flex items-center gap-1 px-3 py-2 text-xs font-semibold whitespace-nowrap rounded-full shadow-sm transition-all cursor-pointer shrink-0 active:scale-95 ${
            sortBy === opt.key
              ? "glass border-coffee-400/50 text-coffee-900"
              : "glass glass-hover text-coffee-600"
          }`}
          id={`sort-${opt.key}`}
        >
          <span>{opt.emoji}</span>
          <span>{opt.label}</span>
        </button>
      ))}
    </div>
  );
}
