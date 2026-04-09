"use client";

import { useState } from "react";
import { Megaphone, Clock, Wifi, WifiOff, MessageCircle } from "lucide-react";
import type { ActiveVibe, VibeReport } from "@/hooks/useCommunityData";

interface VibeCheckProps {
  shopId: string;
  activeVibe: ActiveVibe | null;
  onSubmit: (shopId: string, crowd: VibeReport["crowd"], wifiStatus: VibeReport["wifiStatus"], note: string) => void;
  onRequestAuth: (message: string, action: () => void) => boolean;
}

const CROWD_OPTIONS = [
  { key: "sepi" as const, emoji: "🟢", label: "Sepi", desc: "Banyak meja kosong", color: "#16A34A" },
  { key: "rame" as const, emoji: "🟡", label: "Lumayan Rame", desc: "Sisa beberapa meja", color: "#E8920A" },
  { key: "penuh" as const, emoji: "🔴", label: "Penuh Banget", desc: "Susah cari tempat", color: "#DC2626" },
];

const WIFI_OPTIONS = [
  { key: "lancar" as const, emoji: "📶", label: "WiFi Lancar" },
  { key: "lemot" as const, emoji: "🐌", label: "WiFi Lemot" },
  { key: "mati" as const, emoji: "❌", label: "WiFi Mati" },
];

function formatTime(minutes: number): string {
  if (minutes < 1) return "Baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  return `${hours} jam lalu`;
}

export default function VibeCheck({ shopId, activeVibe, onSubmit, onRequestAuth }: VibeCheckProps) {
  const [showForm, setShowForm] = useState(false);
  const [crowd, setCrowd] = useState<VibeReport["crowd"] | null>(null);
  const [wifiStatus, setWifiStatus] = useState<VibeReport["wifiStatus"] | null>(null);
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!crowd || !wifiStatus) return;
    onSubmit(shopId, crowd, wifiStatus, note);
    setSubmitted(true);
    setTimeout(() => {
      setShowForm(false);
      setSubmitted(false);
      setCrowd(null);
      setWifiStatus(null);
      setNote("");
    }, 1500);
  };

  const activeCrowdCfg = activeVibe
    ? CROWD_OPTIONS.find((c) => c.key === activeVibe.crowd)
    : null;

  return (
    <div>
      <h2 className="font-[family-name:var(--font-grotesk)] text-sm font-bold flex items-center gap-2 mb-3 text-coffee-900">
        <span>🚦</span> Vibe Check
      </h2>

      {/* Active vibe display */}
      {activeVibe && activeCrowdCfg ? (
        <div className="mb-3">
          <div
            className="flex items-center gap-3 p-3 rounded-xl"
            style={{
              background: `${activeCrowdCfg.color}08`,
              border: `1px solid ${activeCrowdCfg.color}25`,
            }}
          >
            <span className="text-2xl">{activeCrowdCfg.emoji}</span>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <strong className="text-sm" style={{ color: activeCrowdCfg.color }}>
                  {activeCrowdCfg.label}
                </strong>
                <span className="text-[0.6rem] px-1.5 py-0.5 rounded-full bg-coffee-100 text-coffee-500 font-medium">
                  {activeVibe.wifiStatus === "lancar" ? "📶 WiFi OK" : activeVibe.wifiStatus === "lemot" ? "🐌 WiFi Lemot" : "❌ WiFi Mati"}
                </span>
              </div>
              <div className="flex items-center gap-1 text-[0.65rem] text-coffee-400 mt-0.5">
                <Clock size={10} />
                <span>Update {formatTime(activeVibe.minutesAgo)}</span>
                <span>·</span>
                <span>{activeVibe.reporterCount} laporan</span>
              </div>
            </div>
          </div>

          {/* Recent notes */}
          {activeVibe.recentReports
            .filter((r) => r.note)
            .slice(0, 2)
            .map((report) => (
              <div key={report.id} className="flex items-start gap-2 mt-2 px-3">
                <MessageCircle size={12} className="text-coffee-300 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-coffee-600">&quot;{report.note}&quot;</p>
                  <p className="text-[0.6rem] text-coffee-400">{formatTime(Math.round((Date.now() - report.timestamp) / 60000))}</p>
                </div>
              </div>
            ))}
        </div>
      ) : (
        <div className="text-center py-4 px-3 bg-coffee-50 rounded-xl border border-coffee-200 mb-3">
          <div className="text-2xl mb-1">🔍</div>
          <p className="text-xs text-coffee-500">Belum ada laporan vibe terkini.</p>
          <p className="text-xs text-coffee-400">Kamu di sini? Bantu update!</p>
        </div>
      )}

      {/* Report button / form */}
      {!showForm ? (
        <button
          onClick={() => onRequestAuth("Login untuk update vibe sekarang 📢", () => setShowForm(true))}
          className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-white rounded-xl transition-all cursor-pointer hover:shadow-[0_4px_12px_rgba(37,99,235,0.25)]"
          style={{ background: "linear-gradient(135deg, #2563EB, #3B82F6)" }}
        >
          <Megaphone size={14} />
          Update Vibe Sekarang
        </button>
      ) : (
        <div className="bg-coffee-50 border border-coffee-200 rounded-xl p-4 animate-fade-in">
          {submitted ? (
            <div className="text-center py-4 animate-fade-in">
              <div className="text-3xl mb-2">📢</div>
              <p className="text-sm font-semibold text-coffee-800">Vibe updated!</p>
              <p className="text-xs text-coffee-500">Laporan kamu membantu komunitas</p>
            </div>
          ) : (
            <>
              {/* Crowd selection */}
              <p className="text-xs font-semibold text-coffee-700 mb-2">Sekarang gimana?</p>
              <div className="flex gap-2 mb-4">
                {CROWD_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => setCrowd(opt.key)}
                    className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-xl border text-center transition-all cursor-pointer active:scale-95 ${
                      crowd === opt.key
                        ? "border-2 shadow-sm"
                        : "border-coffee-200 bg-white hover:bg-coffee-50"
                    }`}
                    style={crowd === opt.key ? { borderColor: opt.color, background: `${opt.color}08` } : {}}
                  >
                    <span className="text-lg">{opt.emoji}</span>
                    <span className="text-[0.65rem] font-semibold text-coffee-700">{opt.label}</span>
                  </button>
                ))}
              </div>

              {/* WiFi status */}
              <p className="text-xs font-semibold text-coffee-700 mb-2">WiFi gimana?</p>
              <div className="flex gap-2 mb-4">
                {WIFI_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => setWifiStatus(opt.key)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer active:scale-95 ${
                      wifiStatus === opt.key
                        ? "bg-blue-50 text-blue-700 border-blue-300"
                        : "bg-white text-coffee-600 border-coffee-200 hover:bg-coffee-50"
                    }`}
                  >
                    <span>{opt.emoji}</span>
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>

              {/* Note */}
              <p className="text-xs font-semibold text-coffee-700 mb-2">Catatan <span className="font-normal text-coffee-400">(opsional)</span></p>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder='Contoh: "AC mati hari ini", "Live music seru!"'
                className="w-full px-3 py-2.5 text-xs bg-white border border-coffee-200 rounded-xl text-coffee-800 placeholder:text-coffee-400 outline-none focus:border-coffee-400 mb-4"
                maxLength={100}
              />

              {/* Submit */}
              <div className="flex gap-2">
                <button
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 text-xs font-semibold text-coffee-500 bg-white border border-coffee-200 rounded-xl hover:bg-coffee-100 cursor-pointer transition-all"
                >
                  Batal
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!crowd || !wifiStatus}
                  className="flex-1 py-2.5 text-xs font-semibold text-white rounded-xl transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ background: "linear-gradient(135deg, #2563EB, #3B82F6)" }}
                >
                  📢 Kirim Laporan
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
