"use client";

import { useState } from "react";
import { Wifi, Plug, Armchair, Star, Users, ChevronDown, ChevronUp } from "lucide-react";
import type { AggregatedRating } from "@/hooks/useCommunityData";

interface CommunityRatingProps {
  shopId: string;
  rating: AggregatedRating | null;
  onSubmit: (shopId: string, wifi: number, power: number, comfort: number) => void;
  onRequestAuth: (message: string, action: () => void) => boolean;
}

const CATEGORY_CONFIG = [
  { key: "wifi", label: "WiFi", icon: Wifi, color: "#2563EB" },
  { key: "power", label: "Colokan", icon: Plug, color: "#E8920A" },
  { key: "comfort", label: "Kenyamanan", icon: Armchair, color: "#DB2777" },
] as const;

function ScoreBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = (value / max) * 100;
  return (
    <div className="flex-1 h-2 rounded-full bg-coffee-100 overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  );
}

function StarSelector({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className="p-0.5 cursor-pointer transition-transform hover:scale-125 active:scale-90"
        >
          <Star
            size={22}
            fill={n <= value ? "#E8920A" : "none"}
            stroke={n <= value ? "#E8920A" : "#D4A574"}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
  );
}

export default function CommunityRating({ shopId, rating, onSubmit, onRequestAuth }: CommunityRatingProps) {
  const [showForm, setShowForm] = useState(false);
  const [wifi, setWifi] = useState(0);
  const [power, setPower] = useState(0);
  const [comfort, setComfort] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (wifi === 0 || power === 0 || comfort === 0) return;
    onSubmit(shopId, wifi, power, comfort);
    setSubmitted(true);
    setTimeout(() => {
      setShowForm(false);
      setSubmitted(false);
      setWifi(0);
      setPower(0);
      setComfort(0);
    }, 1500);
  };

  return (
    <div>
      <h2 className="font-[family-name:var(--font-grotesk)] text-sm font-bold flex items-center gap-2 mb-3 text-coffee-900">
        <span>📶</span> Rating Komunitas
      </h2>

      {/* Current ratings display */}
      {rating ? (
        <div className="space-y-2.5 mb-3">
          {CATEGORY_CONFIG.map((cat) => {
            const val = cat.key === "wifi" ? rating.wifiAvg : cat.key === "power" ? rating.powerAvg : rating.comfortAvg;
            return (
              <div key={cat.key} className="flex items-center gap-3">
                <cat.icon size={15} style={{ color: cat.color }} className="shrink-0" />
                <span className="text-xs text-coffee-600 w-20 shrink-0">{cat.label}</span>
                <ScoreBar value={val} max={5} color={cat.color} />
                <span className="text-xs font-bold text-coffee-800 w-7 text-right">{val}</span>
              </div>
            );
          })}
          <div className="flex items-center gap-1 text-[0.65rem] text-coffee-400 mt-1">
            <Users size={11} />
            <span>{rating.totalRatings} orang sudah rating</span>
          </div>
        </div>
      ) : (
        <div className="text-center py-4 px-3 bg-coffee-50 rounded-xl border border-coffee-200 mb-3">
          <div className="text-2xl mb-1">📶</div>
          <p className="text-xs text-coffee-500">Belum ada rating dari komunitas.</p>
          <p className="text-xs text-coffee-400">Jadilah yang pertama!</p>
        </div>
      )}

      {/* Toggle form button */}
      {!showForm ? (
        <button
          onClick={() => onRequestAuth("Login untuk rate tempat ini ⭐", () => setShowForm(true))}
          className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-coffee-600 bg-coffee-50 border border-coffee-200 rounded-xl hover:bg-coffee-100 hover:border-coffee-300 transition-all cursor-pointer"
        >
          <Star size={14} />
          Rate Tempat Ini
          <ChevronDown size={14} />
        </button>
      ) : (
        <div className="bg-coffee-50 border border-coffee-200 rounded-xl p-4 animate-fade-in">
          {submitted ? (
            <div className="text-center py-4 animate-fade-in">
              <div className="text-3xl mb-2">🎉</div>
              <p className="text-sm font-semibold text-coffee-800">Terima kasih!</p>
              <p className="text-xs text-coffee-500">Rating kamu sudah tercatat</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-coffee-700">Rating kamu:</span>
                <button
                  onClick={() => setShowForm(false)}
                  className="text-coffee-400 hover:text-coffee-600 cursor-pointer"
                >
                  <ChevronUp size={16} />
                </button>
              </div>

              <div className="space-y-3 mb-4">
                {CATEGORY_CONFIG.map((cat) => {
                  const val = cat.key === "wifi" ? wifi : cat.key === "power" ? power : comfort;
                  const setter = cat.key === "wifi" ? setWifi : cat.key === "power" ? setPower : setComfort;
                  return (
                    <div key={cat.key} className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 w-24 shrink-0">
                        <cat.icon size={14} style={{ color: cat.color }} />
                        <span className="text-xs text-coffee-700">{cat.label}</span>
                      </div>
                      <StarSelector value={val} onChange={setter} />
                    </div>
                  );
                })}
              </div>

              <button
                onClick={handleSubmit}
                disabled={wifi === 0 || power === 0 || comfort === 0}
                className="w-full py-2.5 text-xs font-semibold text-white rounded-xl transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-[0_4px_12px_rgba(139,94,60,0.25)]"
                style={{ background: "linear-gradient(135deg, #8B5E3C, #6B4226)" }}
              >
                Kirim Rating
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
