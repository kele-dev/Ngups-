"use client";

import ShopCard from "./ShopCard";
import type { CoffeeShop } from "@/lib/types";
import type { AggregatedRating, ActiveVibe } from "@/hooks/useCommunityData";

interface ShopListPanelProps {
  shops: CoffeeShop[];
  onSelectShop: (shop: CoffeeShop) => void;
  ratingsMap: Record<string, AggregatedRating>;
  vibesMap: Record<string, ActiveVibe>;
}

export default function ShopListPanel({ shops, onSelectShop, ratingsMap, vibesMap }: ShopListPanelProps) {
  if (shops.length === 0) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-30 pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-center p-8">
          <div className="text-center">
            <div className="text-4xl opacity-50 mb-2">☕</div>
            <p className="text-sm text-coffee-600 max-w-[240px]">
              Tidak ada tempat ngopi yang sesuai filter. Coba ubah filter atau kata kunci lain.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 pb-[env(safe-area-inset-bottom)]" id="shop-list-panel">
      <div
        className="flex gap-4 overflow-x-auto p-4 snap-x snap-mandatory"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {shops.map((shop, index) => (
          <ShopCard
            key={shop.id}
            shop={shop}
            onClick={() => onSelectShop(shop)}
            index={index}
            wifiRating={ratingsMap[shop.id] || null}
            activeVibe={vibesMap[shop.id] || null}
          />
        ))}
      </div>
    </div>
  );
}
