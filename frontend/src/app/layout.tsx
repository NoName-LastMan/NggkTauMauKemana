import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { CommandPalette } from "@/components/ui/CommandPalette";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Pasar Lokal Pintar | Etalase UMKM dan Keputusan Usaha Terukur",
  description:
    "Platform penghubung UMKM lokal, pembeli sekitar, dan kreator kreatif lokal dengan etalase digital serta rekomendasi metode SAW yang dapat ditelusuri.",
  openGraph: {
    title: "Pasar Lokal Pintar | Etalase UMKM dan Keputusan Usaha Terukur",
    description:
      "Etalase digital UMKM lokal, bursa kreator terukur, dan keputusan supplier berbasis metode SAW.",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/images/hero-umkm-kopi.jpg",
        width: 1200,
        height: 896,
        alt: "Etalase UMKM lokal Pasar Lokal Pintar",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pasar Lokal Pintar | Etalase UMKM dan Keputusan Usaha Terukur",
    description:
      "Etalase digital UMKM lokal, bursa kreator terukur, dan keputusan supplier berbasis metode SAW.",
    images: ["/images/hero-umkm-kopi.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a className="skip-link" href="#main">
          Lewati ke konten utama
        </a>
        <MotionProvider>
          {children}
          <CommandPalette />
        </MotionProvider>
      </body>
    </html>
  );
}
