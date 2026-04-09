export type CrowdStatus = "green" | "yellow" | "red";

export type ShopMode = "nugas" | "nongkrong" | "meeting";

export type Feature =
  | "wifi"
  | "colokan"
  | "ac"
  | "kursi_empuk"
  | "parkir"
  | "makanan_berat"
  | "outdoor"
  | "live_music"
  | "meeting_room"
  | "nonsmoking"
  | "quiet"
  | "pemandangan"
  | "heritage"
  | "perpustakaan"
  | "workshop"
  | "keluarga"
  | "24jam";

export interface MenuItem {
  name: string;
  price: number;
  description: string;
  badge: "Best Seller" | "Signature" | null;
}

export interface Promo {
  id: string;
  title: string;
  description: string;
  discount: string;
  validFrom: string;
  validTo: string;
  isActive: boolean;
}

export interface CoffeeShop {
  id: string;
  name: string;
  coordinates: [number, number]; // [lat, lng]
  address: string;
  description: string;
  modes: ShopMode[];
  crowd: CrowdStatus;
  rating: number;
  reviewCount: number;
  hours: string;
  priceRange: string;
  features: Feature[];
  phone: string;
  signatureMenu: MenuItem[];
  promos: Promo[];
  tags: string[];
  distance?: number; // Computed
  openNow?: boolean | null; // From Google Places
  googleMapsUri?: string; // From Google Places
  photoRef?: string; // Google Places photo reference
}

export interface ModeConfig {
  label: string;
  emoji: string;
  color: string;
  gradient: string;
  description: string;
}

export interface CrowdConfig {
  label: string;
  sublabel: string;
  emoji: string;
  color: string;
}

export interface FeatureConfig {
  label: string;
  icon: string;
}
