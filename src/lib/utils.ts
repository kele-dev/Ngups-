import type { CoffeeShop, ModeConfig, CrowdConfig, FeatureConfig, ShopMode, CrowdStatus } from "./types";

export const PONTIANAK_CENTER: [number, number] = [-0.0226, 109.3425];

export const MODE_CONFIGS: Record<ShopMode, ModeConfig> = {
  nugas: {
    label: "Mode Nugas/WFC",
    emoji: "💻",
    color: "#4F46E5",
    gradient: "from-indigo-600 to-purple-600",
    description: "Colokan banyak, kursi empuk, WiFi stabil",
  },
  nongkrong: {
    label: "Mode Mabar/Nongkrong",
    emoji: "🍻",
    color: "#F59E0B",
    gradient: "from-amber-500 to-red-500",
    description: "Harga merakyat, buka malam, makanan berat",
  },
  meeting: {
    label: "Mode Meeting/Date",
    emoji: "💼",
    color: "#EC4899",
    gradient: "from-pink-500 to-violet-500",
    description: "Vibe tenang, estetik, musik chill",
  },
};

export const CROWD_CONFIGS: Record<CrowdStatus, CrowdConfig> = {
  green: { label: "Aman", sublabel: "Banyak meja kosong", emoji: "🟢", color: "#22C55E" },
  yellow: { label: "Mulai Penuh", sublabel: "Sisa 1-2 meja", emoji: "🟡", color: "#F59E0B" },
  red: { label: "Penuh", sublabel: "Waiting list", emoji: "🔴", color: "#EF4444" },
};

export const FEATURE_LABELS: Record<string, FeatureConfig> = {
  wifi: { label: "WiFi", icon: "Wifi" },
  colokan: { label: "Colokan", icon: "Plug" },
  ac: { label: "AC", icon: "Snowflake" },
  kursi_empuk: { label: "Kursi Empuk", icon: "Armchair" },
  parkir: { label: "Parkir Luas", icon: "Car" },
  makanan_berat: { label: "Makanan Berat", icon: "UtensilsCrossed" },
  outdoor: { label: "Outdoor", icon: "TreePine" },
  live_music: { label: "Live Music", icon: "Music" },
  meeting_room: { label: "Ruang Meeting", icon: "Users" },
  nonsmoking: { label: "Non-Smoking", icon: "Ban" },
  quiet: { label: "Suasana Tenang", icon: "Volume1" },
  pemandangan: { label: "View Bagus", icon: "Eye" },
  heritage: { label: "Heritage", icon: "Landmark" },
  perpustakaan: { label: "Perpustakaan", icon: "BookOpen" },
  workshop: { label: "Workshop", icon: "Beaker" },
  keluarga: { label: "Family Friendly", icon: "Heart" },
  "24jam": { label: "24 Jam", icon: "Clock" },
};

/** Haversine distance in KM */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/** Format distance for display */
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)}m`;
  return `${km.toFixed(1)}km`;
}

/** Format price in Rupiah */
export function formatRupiah(price: number): string {
  return `Rp${price.toLocaleString("id-ID")}`;
}
