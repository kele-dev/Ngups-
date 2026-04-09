"use client";

import { useState, useMemo } from "react";
import { X, Sparkles, Wifi, Plug, Moon, Wallet, Armchair, ChevronRight, MapPin, Star } from "lucide-react";
import { formatDistance } from "@/lib/utils";
import type { CoffeeShop, ShopMode } from "@/lib/types";
import type { AggregatedRating } from "@/hooks/useCommunityData";

interface MoodPickerProps {
  isOpen: boolean;
  onClose: () => void;
  shops: CoffeeShop[];
  ratingsMap: Record<string, AggregatedRating>;
  onSelectShop: (shop: CoffeeShop) => void;
}

const PURPOSES = [
  { key: "nugas" as ShopMode, emoji: "💻", label: "Nugas / WFC", desc: "Butuh fokus & produktif" },
  { key: "nongkrong" as ShopMode, emoji: "🍻", label: "Nongkrong", desc: "Santai sama teman" },
  { key: "meeting" as ShopMode, emoji: "💼", label: "Meeting / Date", desc: "Kesan profesional / romantis" },
];

const PREFERENCES = [
  { key: "wifi", icon: Wifi, label: "WiFi Kenceng", color: "text-blue-600 bg-blue-50 border-blue-200" },
  { key: "colokan", icon: Plug, label: "Colokan Banyak", color: "text-amber-600 bg-amber-50 border-amber-200" },
  { key: "malam", icon: Moon, label: "Buka Malam", color: "text-indigo-600 bg-indigo-50 border-indigo-200" },
  { key: "murah", icon: Wallet, label: "Budget Friendly", color: "text-green-600 bg-green-50 border-green-200" },
  { key: "nyaman", icon: Armchair, label: "Kursi Empuk", color: "text-pink-600 bg-pink-50 border-pink-200" },
];

type Step = "purpose" | "preferences" | "results";

function computeScore(
  shop: CoffeeShop,
  purpose: ShopMode,
  prefs: string[],
  rating: AggregatedRating | null
): number {
  let score = 0;
  const maxScore = 100;

  // Mode match (35 pts)
  if (shop.modes.includes(purpose)) score += 35;

  // Google rating bonus (15 pts)
  if (shop.rating > 0) score += (shop.rating / 5) * 15;

  // Preference matching (50 pts total, divided by prefs count)
  if (prefs.length > 0) {
    const ptsPerPref = 50 / prefs.length;

    prefs.forEach((pref) => {
      switch (pref) {
        case "wifi":
          if (shop.features.includes("wifi")) score += ptsPerPref * 0.5;
          if (rating && rating.wifiAvg >= 3.5) score += ptsPerPref * 0.5;
          else if (!rating && shop.features.includes("wifi")) score += ptsPerPref * 0.3;
          break;
        case "colokan":
          if (shop.features.includes("colokan")) score += ptsPerPref * 0.5;
          if (rating && rating.powerAvg >= 3.5) score += ptsPerPref * 0.5;
          else if (!rating && shop.features.includes("colokan")) score += ptsPerPref * 0.3;
          break;
        case "malam": {
          const h = shop.hours.toLowerCase();
          if (h.includes("24") || h.includes("00:00") || h.includes("23:") || h.includes("22:") || h.includes("01:") || h.includes("02:")) {
            score += ptsPerPref;
          }
          break;
        }
        case "murah":
          if (shop.priceRange === "$" || shop.priceRange === "Gratis") score += ptsPerPref;
          else if (shop.priceRange === "$$") score += ptsPerPref * 0.5;
          break;
        case "nyaman":
          if (shop.features.includes("kursi_empuk")) score += ptsPerPref * 0.5;
          if (rating && rating.comfortAvg >= 3.5) score += ptsPerPref * 0.5;
          else if (!rating) score += ptsPerPref * 0.2;
          break;
      }
    });
  } else {
    // No prefs selected, give some points for having features
    score += 20;
  }

  return Math.min(Math.round(score), maxScore);
}

export default function MoodPicker({ isOpen, onClose, shops, ratingsMap, onSelectShop }: MoodPickerProps) {
  const [step, setStep] = useState<Step>("purpose");
  const [purpose, setPurpose] = useState<ShopMode | null>(null);
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>([]);

  const results = useMemo(() => {
    if (!purpose) return [];

    return shops
      .map((shop) => ({
        shop,
        score: computeScore(shop, purpose, selectedPrefs, ratingsMap[shop.id] || null),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }, [shops, purpose, selectedPrefs, ratingsMap]);

  const handlePurposeSelect = (mode: ShopMode) => {
    setPurpose(mode);
    setStep("preferences");
  };

  const togglePref = (key: string) => {
    setSelectedPrefs((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]
    );
  };

  const handleShowResults = () => {
    setStep("results");
  };

  const handleReset = () => {
    setStep("purpose");
    setPurpose(null);
    setSelectedPrefs([]);
  };

  const handleSelectResult = (shop: CoffeeShop) => {
    onSelectShop(shop);
    onClose();
    setTimeout(handleReset, 500);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-[60] bg-black/30" onClick={onClose} />

      {/* Sheet */}
      <div className="fixed bottom-0 left-0 right-0 z-[70] bg-white rounded-t-3xl max-h-[85vh] flex flex-col shadow-[0_-8px_40px_rgba(0,0,0,0.12)] animate-slide-up md:max-w-[480px] md:mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-2 shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles size={20} className="text-accent-warm" />
            <h2 className="font-[family-name:var(--font-grotesk)] text-lg font-bold text-coffee-900">
              Cari Sesuai Mood
            </h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-coffee-50 text-coffee-400 transition-colors cursor-pointer">
            <X size={20} />
          </button>
        </div>

        {/* Steps indicator */}
        <div className="flex gap-1.5 px-5 mb-3">
          {["purpose", "preferences", "results"].map((s, i) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-all ${
                i <= ["purpose", "preferences", "results"].indexOf(step)
                  ? "bg-coffee-500"
                  : "bg-coffee-200"
              }`}
            />
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 pb-6">
          {/* Step 1: Purpose */}
          {step === "purpose" && (
            <div className="animate-fade-in">
              <p className="text-sm text-coffee-500 mb-4">Mau ngapain hari ini?</p>
              <div className="flex flex-col gap-3">
                {PURPOSES.map((p) => (
                  <button
                    key={p.key}
                    onClick={() => handlePurposeSelect(p.key)}
                    className="flex items-center gap-4 p-4 rounded-2xl border border-coffee-200 bg-coffee-50/50 hover:bg-coffee-100 hover:border-coffee-300 active:scale-[0.98] transition-all cursor-pointer text-left group"
                  >
                    <span className="text-3xl">{p.emoji}</span>
                    <div className="flex-1">
                      <div className="font-semibold text-coffee-900">{p.label}</div>
                      <div className="text-xs text-coffee-500">{p.desc}</div>
                    </div>
                    <ChevronRight size={18} className="text-coffee-300 group-hover:text-coffee-500 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Preferences */}
          {step === "preferences" && (
            <div className="animate-fade-in">
              <p className="text-sm text-coffee-500 mb-4">Yang penting apa? <span className="text-coffee-400">(pilih satu atau lebih)</span></p>
              <div className="flex flex-wrap gap-2 mb-6">
                {PREFERENCES.map((p) => {
                  const selected = selectedPrefs.includes(p.key);
                  return (
                    <button
                      key={p.key}
                      onClick={() => togglePref(p.key)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer active:scale-95 ${
                        selected
                          ? p.color + " shadow-sm"
                          : "bg-white text-coffee-600 border-coffee-200 hover:bg-coffee-50"
                      }`}
                    >
                      <p.icon size={16} />
                      {p.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep("purpose")}
                  className="px-5 py-3 text-sm font-semibold text-coffee-500 bg-coffee-50 rounded-xl hover:bg-coffee-100 transition-all cursor-pointer"
                >
                  Kembali
                </button>
                <button
                  onClick={handleShowResults}
                  className="flex-1 py-3 text-sm font-semibold text-white rounded-xl shadow-[0_4px_16px_rgba(139,94,60,0.25)] hover:shadow-[0_6px_20px_rgba(139,94,60,0.35)] hover:-translate-y-0.5 active:scale-[0.97] transition-all cursor-pointer"
                  style={{ background: "linear-gradient(135deg, #8B5E3C, #6B4226)" }}
                >
                  <Sparkles size={16} className="inline mr-2" />
                  Carikan! ({selectedPrefs.length} preferensi)
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Results */}
          {step === "results" && (
            <div className="animate-fade-in">
              <p className="text-sm text-coffee-500 mb-4">
                Rekomendasi terbaik untuk kamu ✨
              </p>
              <div className="flex flex-col gap-3">
                {results.map(({ shop, score }, idx) => (
                  <button
                    key={shop.id}
                    onClick={() => handleSelectResult(shop)}
                    className="flex items-center gap-3 p-4 rounded-2xl border border-coffee-200 bg-white hover:bg-coffee-50 hover:border-coffee-300 active:scale-[0.98] transition-all cursor-pointer text-left group"
                  >
                    {/* Rank */}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold shrink-0 ${
                      idx === 0 ? "bg-amber-100 text-amber-600" :
                      idx === 1 ? "bg-gray-100 text-gray-500" :
                      "bg-orange-50 text-orange-400"
                    }`}>
                      {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-coffee-900 truncate">{shop.name}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="flex items-center gap-0.5 text-xs text-accent-warm font-semibold">
                          <Star size={11} fill="#E8920A" stroke="#E8920A" />
                          {shop.rating}
                        </span>
                        <span className="flex items-center gap-0.5 text-xs text-coffee-400">
                          <MapPin size={11} />
                          {formatDistance(shop.distance ?? 0)}
                        </span>
                        <span className="text-xs text-coffee-400">{shop.priceRange}</span>
                      </div>
                    </div>

                    {/* Match Score */}
                    <div className="text-right shrink-0">
                      <div className={`text-lg font-bold font-[family-name:var(--font-grotesk)] ${
                        score >= 70 ? "text-green-600" : score >= 45 ? "text-amber-600" : "text-coffee-400"
                      }`}>
                        {score}%
                      </div>
                      <div className="text-[0.6rem] text-coffee-400 font-medium">match</div>
                    </div>
                  </button>
                ))}
              </div>

              <button
                onClick={handleReset}
                className="w-full mt-4 py-3 text-sm font-semibold text-coffee-500 bg-coffee-50 rounded-xl hover:bg-coffee-100 transition-all cursor-pointer"
              >
                🔄 Cari Lagi
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
