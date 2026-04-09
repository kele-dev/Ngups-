"use client";

import { Star, MapPin, Clock, Flame, Wifi } from "lucide-react";
import { CROWD_CONFIGS, formatDistance } from "@/lib/utils";
import type { CoffeeShop } from "@/lib/types";
import type { AggregatedRating, ActiveVibe } from "@/hooks/useCommunityData";

interface ShopCardProps {
  shop: CoffeeShop;
  onClick: () => void;
  index: number;
  wifiRating?: AggregatedRating | null;
  activeVibe?: ActiveVibe | null;
}

export default function ShopCard({ shop, onClick, index, wifiRating, activeVibe }: ShopCardProps) {
  const vibeCrowd = activeVibe ? activeVibe.crowd : shop.crowd;
  const crowdCfg = CROWD_CONFIGS[
    vibeCrowd === "sepi" ? "green" :
    vibeCrowd === "rame" ? "yellow" :
    vibeCrowd === "penuh" ? "red" : shop.crowd
  ];

  return (
    <div
      className="shrink-0 w-[280px] md:w-[320px] p-4 glass rounded-2xl cursor-pointer transition-all hover:-translate-y-1 hover:border-coffee-300/60 hover:shadow-xl active:scale-[0.98] snap-start animate-fade-in"
      style={{ animationDelay: `${index * 50}ms` }}
      onClick={onClick}
      id={`shop-card-${shop.id}`}
    >
      {/* Top Row */}
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-[family-name:var(--font-grotesk)] text-sm font-bold leading-tight flex-1 mr-2 text-coffee-900">
          {shop.name}
        </h3>
        <div className="flex items-center gap-1.5 shrink-0">
          {wifiRating && (
            <span className="flex items-center gap-0.5 text-[0.6rem] px-1.5 py-0.5 rounded-full font-semibold bg-blue-50 text-blue-600 border border-blue-200">
              <Wifi size={10} /> {wifiRating.wifiAvg}
            </span>
          )}
          <span
            className="text-[0.65rem] px-2 py-0.5 rounded-full font-semibold"
            style={{ background: `${crowdCfg.color}15`, color: crowdCfg.color }}
          >
            {crowdCfg.emoji} {crowdCfg.label}
            {activeVibe && <span className="opacity-70"> · {activeVibe.minutesAgo < 60 ? `${activeVibe.minutesAgo}m` : `${Math.floor(activeVibe.minutesAgo / 60)}h`}</span>}
          </span>
        </div>
      </div>

      {/* Meta Row */}
      <div className="flex items-center gap-3 mb-2 flex-wrap">
        <span className="flex items-center gap-1 text-xs font-semibold text-accent-warm">
          <Star size={13} fill="#E8920A" stroke="#E8920A" />
          {shop.rating}
        </span>
        <span className="flex items-center gap-1 text-[0.7rem] text-coffee-500">
          <MapPin size={12} />
          {formatDistance(shop.distance ?? 0)}
        </span>
        <span className="text-[0.7rem] text-coffee-700 font-semibold">{shop.priceRange}</span>
        {shop.openNow !== null && shop.openNow !== undefined && (
          <span className={`text-[0.6rem] px-1.5 py-0.5 rounded-full font-bold ${
            shop.openNow ? "bg-green-100 text-green-700 border border-green-200" : "bg-red-100 text-red-600 border border-red-200"
          }`}>
            {shop.openNow ? "🟢 Buka" : "🔴 Tutup"}
          </span>
        )}
        <span className="flex items-center gap-1 text-[0.7rem] text-coffee-500">
          <Clock size={12} />
          {shop.hours}
        </span>
      </div>

      {/* Tags */}
      <div className="flex gap-1.5 flex-wrap">
        {shop.modes.map((mode) => (
          <span
            key={mode}
            className="text-[0.6rem] px-2 py-0.5 bg-coffee-50 rounded-full text-coffee-600 border border-coffee-200"
          >
            {mode === "nugas" && "💻 Nugas"}
            {mode === "nongkrong" && "🍻 Nongkrong"}
            {mode === "meeting" && "💼 Meeting"}
          </span>
        ))}
        {shop.tags.slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="text-[0.6rem] px-2 py-0.5 bg-coffee-50 rounded-full text-coffee-500 border border-coffee-200"
          >
            #{tag}
          </span>
        ))}
      </div>

      {/* Promo Badge */}
      {shop.promos.length > 0 && (
        <div className="flex items-center gap-1 mt-2 px-2.5 py-1.5 rounded-lg text-[0.68rem] font-semibold text-red-700 border border-red-200 animate-glow-border"
          style={{ background: "rgba(220,38,38,0.06)" }}
        >
          <Flame size={12} />
          {shop.promos[0].title}
        </div>
      )}
    </div>
  );
}
