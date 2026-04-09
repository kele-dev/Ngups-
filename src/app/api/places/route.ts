import { NextRequest, NextResponse } from "next/server";

const API_KEY = process.env.GOOGLE_PLACES_API_KEY;

const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.shortFormattedAddress",
  "places.location",
  "places.rating",
  "places.userRatingCount",
  "places.priceLevel",
  "places.regularOpeningHours",
  "places.currentOpeningHours",
  "places.nationalPhoneNumber",
  "places.internationalPhoneNumber",
  "places.editorialSummary",
  "places.types",
  "places.googleMapsUri",
  "places.photos",
].join(",");

const PRICE_MAP: Record<string, string> = {
  PRICE_LEVEL_FREE: "Gratis",
  PRICE_LEVEL_INEXPENSIVE: "$",
  PRICE_LEVEL_MODERATE: "$$",
  PRICE_LEVEL_EXPENSIVE: "$$$",
  PRICE_LEVEL_VERY_EXPENSIVE: "$$$$",
};

function getTodayHours(regularOpeningHours: any): string {
  if (!regularOpeningHours?.periods) return "Lihat Google Maps";

  const now = new Date();
  const jsDay = now.getDay(); // 0=Sun

  const todayPeriods = regularOpeningHours.periods.filter(
    (p: any) => p.open?.day === jsDay
  );

  if (todayPeriods.length === 0) return "Tutup hari ini";

  return todayPeriods
    .map((p: any) => {
      const openH = String(p.open?.hour ?? 0).padStart(2, "0");
      const openM = String(p.open?.minute ?? 0).padStart(2, "0");
      const closeH = String(p.close?.hour ?? 0).padStart(2, "0");
      const closeM = String(p.close?.minute ?? 0).padStart(2, "0");
      return `${openH}:${openM} - ${closeH}:${closeM}`;
    })
    .join(", ");
}

function hashCode(s: string): number {
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = (hash << 5) - hash + s.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function assignModes(types: string[]): string[] {
  const modes: string[] = [];
  const has = (t: string) => types.includes(t);

  // Heuristic assignment based on Google types
  if (has("cafe") || has("coffee_shop")) modes.push("nugas");
  if (has("restaurant") || has("bar") || has("meal_takeaway")) modes.push("nongkrong");
  if (has("cafe") || has("coffee_shop")) modes.push("meeting");

  // Default: at least nongkrong
  if (modes.length === 0) modes.push("nongkrong");
  return [...new Set(modes)];
}

function assignFeatures(types: string[]): string[] {
  const features: string[] = ["wifi", "parkir"];
  if (types.includes("cafe") || types.includes("coffee_shop")) {
    features.push("ac", "colokan");
  }
  if (types.includes("restaurant")) {
    features.push("makanan_berat");
  }
  return features;
}

export async function GET(request: NextRequest) {
  if (!API_KEY) {
    return NextResponse.json(
      { error: "GOOGLE_PLACES_API_KEY not configured" },
      { status: 500 }
    );
  }

  const searchParams = request.nextUrl.searchParams;
  const lat = parseFloat(searchParams.get("lat") || "-0.0226");
  const lng = parseFloat(searchParams.get("lng") || "109.3425");
  const radius = parseFloat(searchParams.get("radius") || "5000");

  try {
    const response = await fetch(
      "https://places.googleapis.com/v1/places:searchNearby",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": API_KEY,
          "X-Goog-FieldMask": FIELD_MASK,
        },
        body: JSON.stringify({
          includedTypes: ["cafe", "coffee_shop"],
          maxResultCount: 20,
          languageCode: "id",
          locationRestriction: {
            circle: {
              center: { latitude: lat, longitude: lng },
              radius: radius,
            },
          },
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Google Places API error:", response.status, errorData);
      return NextResponse.json(
        {
          error: `Google API error: ${response.status}`,
          details: errorData,
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    const places = data.places || [];

    const shops = places.map((place: any) => {
      const id = place.id || "";
      const hash = hashCode(id);
      const crowdOptions = ["green", "yellow", "red"] as const;
      const types = place.types || [];

      return {
        id,
        name: place.displayName?.text || "Unknown",
        coordinates: [
          place.location?.latitude ?? lat,
          place.location?.longitude ?? lng,
        ],
        address:
          place.shortFormattedAddress ||
          place.formattedAddress ||
          "Pontianak",
        description:
          place.editorialSummary?.text ||
          `Tempat ngopi di ${place.shortFormattedAddress || "Pontianak"}`,
        modes: assignModes(types),
        crowd: crowdOptions[hash % 3],
        rating: place.rating ?? 0,
        reviewCount: place.userRatingCount ?? 0,
        hours: getTodayHours(place.regularOpeningHours),
        openNow: place.currentOpeningHours?.openNow ?? null,
        priceRange: PRICE_MAP[place.priceLevel] || "$$",
        features: assignFeatures(types),
        phone:
          place.nationalPhoneNumber ||
          place.internationalPhoneNumber ||
          "",
        signatureMenu: [],
        promos: [],
        tags: types
          .filter(
            (t: string) =>
              !["point_of_interest", "establishment", "food", "store"].includes(t)
          )
          .slice(0, 3),
        googleMapsUri: place.googleMapsUri || "",
        photoRef: place.photos?.[0]?.name || "",
      };
    });

    return NextResponse.json({ shops, source: "google" });
  } catch (err: any) {
    console.error("Places API fetch error:", err);
    return NextResponse.json(
      { error: "Failed to fetch from Google Places", message: err.message },
      { status: 500 }
    );
  }
}
