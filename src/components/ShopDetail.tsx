"use client";

import {
  Star, MapPin, Clock, Phone, Navigation, Bookmark, Share2,
  Wifi, Plug, Snowflake, Armchair, Car, UtensilsCrossed, TreePine,
  Music, Users, Ban, Volume1, Eye, Landmark, BookOpen, Beaker,
  Heart, Flame,
} from "lucide-react";
import { CROWD_CONFIGS, MODE_CONFIGS, FEATURE_LABELS, formatDistance, formatRupiah } from "@/lib/utils";
import type { CoffeeShop } from "@/lib/types";
import CommunityRating from "./CommunityRating";
import VibeCheck from "./VibeCheck";
import CommunityPhotos from "./CommunityPhotos";
import type { AggregatedRating, ActiveVibe, VibeReport } from "@/hooks/useCommunityData";

const ICON_MAP: Record<string, React.ElementType> = {
  Wifi, Plug, Snowflake, Armchair, Car, UtensilsCrossed, TreePine,
  Music, Users, Ban, Volume1, Eye, Landmark, BookOpen, Beaker, Heart, Clock,
};

interface ShopDetailProps {
  shop: CoffeeShop;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onClose: () => void;
  communityRating: AggregatedRating | null;
  activeVibe: ActiveVibe | null;
  onSubmitRating: (shopId: string, wifi: number, power: number, comfort: number) => void;
  onSubmitVibe: (shopId: string, crowd: VibeReport["crowd"], wifiStatus: VibeReport["wifiStatus"], note: string) => void;
  onRequestAuth: (message: string, action: () => void) => boolean;
}

export default function ShopDetail({ shop, isBookmarked, onToggleBookmark, onClose, communityRating, activeVibe, onSubmitRating, onSubmitVibe, onRequestAuth }: ShopDetailProps) {
  const crowdCfg = CROWD_CONFIGS[shop.crowd];

  const handleDirections = () => {
    const url = shop.googleMapsUri || `https://www.google.com/maps/dir/?api=1&destination=${shop.coordinates[0]},${shop.coordinates[1]}`;
    window.open(url, "_blank");
  };

  const handleCall = () => {
    window.open(`tel:${shop.phone}`, "_self");
  };

  const handleShare = async () => {
    const data = {
      title: `${shop.name} — Ngups!`,
      text: `Cek ${shop.name} di Ngups! App. ${shop.description}`,
      url: window.location.href,
    };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(`${shop.name}\n${shop.address}\n${shop.description}`);
        alert("Info tempat sudah disalin ke clipboard! 📋");
      }
    } catch { /* cancelled */ }
  };

  return (
    <div className="flex flex-col gap-4 animate-fade-in" id="shop-detail">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <h1 className="font-[family-name:var(--font-grotesk)] text-xl font-bold tracking-tight leading-tight text-coffee-900">
          {shop.name}
        </h1>
        <span
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0"
          style={{
            background: `${crowdCfg.color}12`,
            color: crowdCfg.color,
            border: `1px solid ${crowdCfg.color}30`,
          }}
        >
          {crowdCfg.emoji} {crowdCfg.label}
        </span>
      </div>

      {/* Meta */}
      <div className="flex items-center gap-4 flex-wrap">
        <span className="flex items-center gap-1 text-accent-warm font-bold text-sm">
          <Star size={15} fill="#E8920A" stroke="#E8920A" />
          {shop.rating}
          <span className="text-coffee-500 font-normal text-xs">({shop.reviewCount} ulasan)</span>
        </span>
        <span className="flex items-center gap-1 text-sm text-coffee-600">
          <Clock size={14} /> {shop.hours}
        </span>
        {shop.openNow !== null && shop.openNow !== undefined && (
          <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
            shop.openNow ? "bg-green-100 text-green-700 border border-green-200" : "bg-red-100 text-red-600 border border-red-200"
          }`}>
            {shop.openNow ? "🟢 Buka Sekarang" : "🔴 Tutup"}
          </span>
        )}
        <span className="text-sm text-coffee-800 font-semibold">{shop.priceRange}</span>
        <span className="flex items-center gap-1 text-sm text-coffee-600">
          <MapPin size={14} /> {formatDistance(shop.distance ?? 0)}
        </span>
      </div>

      {/* Address */}
      <p className="text-sm text-coffee-500 flex items-start gap-1.5">
        <MapPin size={14} className="shrink-0 mt-0.5" />
        {shop.address}
      </p>

      {/* Mode Tags */}
      <div className="flex gap-2 flex-wrap">
        {shop.modes.map((mode) => {
          const cfg = MODE_CONFIGS[mode];
          return (
            <span
              key={mode}
              className={`flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full border ${
                mode === "nugas"
                  ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                  : mode === "nongkrong"
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-pink-50 text-pink-700 border-pink-200"
              }`}
            >
              {cfg.emoji} {cfg.label}
            </span>
          );
        })}
      </div>

      {/* Description */}
      <p className="text-sm text-coffee-700 leading-relaxed">{shop.description}</p>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleDirections}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-white shadow-[0_4px_16px_rgba(139,94,60,0.25)] hover:shadow-[0_6px_24px_rgba(139,94,60,0.35)] hover:-translate-y-0.5 active:scale-[0.97] transition-all cursor-pointer"
          style={{ background: "linear-gradient(135deg, #8B5E3C, #6B4226)" }}
        >
          <Navigation size={16} /> Rute
        </button>
        <button
          onClick={handleCall}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-coffee-700 bg-coffee-50 border border-coffee-200 hover:bg-coffee-100 hover:border-coffee-300 active:scale-[0.97] transition-all cursor-pointer"
        >
          <Phone size={16} /> Telepon
        </button>
        <button
          onClick={onToggleBookmark}
          className="w-12 flex items-center justify-center rounded-xl bg-coffee-50 border border-coffee-200 hover:bg-coffee-100 active:scale-[0.97] transition-all cursor-pointer"
        >
          <Bookmark
            size={18}
            fill={isBookmarked ? "#E8920A" : "none"}
            stroke={isBookmarked ? "#E8920A" : "currentColor"}
            className={isBookmarked ? "text-accent-warm" : "text-coffee-500"}
          />
        </button>
        <button
          onClick={handleShare}
          className="w-12 flex items-center justify-center rounded-xl bg-coffee-50 border border-coffee-200 hover:bg-coffee-100 active:scale-[0.97] transition-all text-coffee-500 cursor-pointer"
        >
          <Share2 size={18} />
        </button>
      </div>

      <hr className="border-coffee-200" />

      {/* Features */}
      <div>
        <h2 className="font-[family-name:var(--font-grotesk)] text-sm font-bold flex items-center gap-2 mb-2 text-coffee-900">
          <span>🏷️</span> Fasilitas
        </h2>
        <div className="flex flex-wrap gap-2">
          {shop.features.map((feat) => {
            const cfg = FEATURE_LABELS[feat];
            if (!cfg) return null;
            const Icon = ICON_MAP[cfg.icon];
            return (
              <span
                key={feat}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-coffee-50 text-coffee-700 border border-coffee-200"
              >
                {Icon && <Icon size={13} />}
                {cfg.label}
              </span>
            );
          })}
        </div>
      </div>

      <hr className="border-coffee-200" />

      {/* Active Promos */}
      {shop.promos.length > 0 && (
        <>
          <div>
            <h2 className="font-[family-name:var(--font-grotesk)] text-sm font-bold flex items-center gap-2 mb-2 text-coffee-900">
              <span>🔥</span> Promo Aktif
            </h2>
            <div className="flex flex-col gap-2">
              {shop.promos.map((promo) => (
                <div
                  key={promo.id}
                  className="relative p-4 rounded-xl border animate-glow-border overflow-hidden"
                  style={{
                    background: "linear-gradient(135deg, rgba(220,38,38,0.04), rgba(245,158,11,0.04))",
                    borderColor: "rgba(220,38,38,0.2)",
                  }}
                >
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[0.65rem] font-bold rounded-full bg-accent-hot text-white uppercase tracking-wider mb-2">
                    <Flame size={11} /> {promo.discount}
                  </span>
                  <div className="text-sm font-bold text-coffee-900 mb-1">{promo.title}</div>
                  <div className="text-xs text-coffee-500">{promo.description}</div>
                  <div className="flex items-center gap-1 text-xs text-accent-warm font-semibold mt-2">
                    <Clock size={12} /> {promo.validFrom} — {promo.validTo}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <hr className="border-coffee-200" />
        </>
      )}

      {/* Signature Menu */}
      <div>
        <h2 className="font-[family-name:var(--font-grotesk)] text-sm font-bold flex items-center gap-2 mb-2 text-coffee-900">
          <span>⭐</span> Menu Jagoan
        </h2>
        <div className="flex flex-col gap-2">
          {shop.signatureMenu.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 p-3 rounded-xl bg-coffee-50 border border-coffee-200 transition-all hover:border-coffee-300 hover:translate-x-1"
            >
              <div className="w-11 h-11 rounded-lg flex items-center justify-center text-xl shrink-0"
                style={{ background: "linear-gradient(135deg, #D4A574, #C08B5C)" }}
              >
                {idx === 0 ? "🏆" : idx === 1 ? "🥈" : "🥉"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-coffee-900 flex items-center gap-2">
                  {item.name}
                  {item.badge && (
                    <span
                      className={`text-[0.55rem] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider border ${
                        item.badge === "Best Seller"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-pink-50 text-pink-700 border-pink-200"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
                <div className="text-[0.7rem] text-coffee-500 mt-0.5">{item.description}</div>
              </div>
              <div className="font-[family-name:var(--font-grotesk)] text-sm font-bold text-coffee-700 whitespace-nowrap">
                {formatRupiah(item.price)}
              </div>
            </div>
          ))}
        </div>
      </div>

      <hr className="border-coffee-200" />

      {/* Community Rating */}
      <CommunityRating
        shopId={shop.id}
        rating={communityRating}
        onSubmit={onSubmitRating}
        onRequestAuth={onRequestAuth}
      />

      <hr className="border-coffee-200" />

      {/* Vibe Check */}
      <VibeCheck
        shopId={shop.id}
        activeVibe={activeVibe}
        onSubmit={onSubmitVibe}
        onRequestAuth={onRequestAuth}
      />

      <hr className="border-coffee-200" />

      {/* Community Photos */}
      <CommunityPhotos shopId={shop.id} onRequestAuth={onRequestAuth} />
    </div>
  );
}
