import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const grotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Ngups! — Cari Tempat Ngopi Terbaik di Sekitarmu",
  description:
    "Temukan warung kopi & coffee shop terbaik di Pontianak. Filter berdasarkan tujuan ngopi, cek keramaian real-time, dan dapatkan promo eksklusif.",
  keywords: [
    "warkop",
    "coffee shop",
    "Pontianak",
    "warung kopi",
    "ngopi",
    "kafe",
    "cafe finder",
  ],
  openGraph: {
    title: "Ngups! — Cari Tempat Ngopi Terbaik di Sekitarmu",
    description:
      "Temukan warung kopi & coffee shop terbaik di Pontianak. Super niche coffee finder.",
    type: "website",
    locale: "id_ID",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#FFF9F3",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${jakarta.variable} ${grotesk.variable} h-full antialiased`}
    >
      <body className="h-full overflow-hidden bg-[#FFF9F3] text-[#2A1A0E] font-[family-name:var(--font-jakarta)]">
        {children}
      </body>
    </html>
  );
}
