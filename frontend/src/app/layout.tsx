import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { WhatsAppBagDrawer } from "@/components/bag/WhatsAppBagDrawer";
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

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Pasar Lokal Pintar | Marketplace UMKM & Kreator Semarang",
  description:
    "Belanja langsung dari UMKM tetangga Semarang tanpa komisi perantara, temukan kreator produk lokal, dan pilih mitra usaha secara cerdas.",
  openGraph: {
    title: "Pasar Lokal Pintar | Marketplace UMKM & Kreator Semarang",
    description:
      "Marketplace etalase UMKM lokal Semarang, direktori kreator kreatif, dan asisten keputusan berbasis metode SAW.",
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
    title: "Pasar Lokal Pintar | Marketplace UMKM & Kreator Semarang",
    description:
      "Marketplace etalase UMKM lokal Semarang, direktori kreator kreatif, dan asisten keputusan berbasis metode SAW.",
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
      className={`${geistSans.variable} ${geistMono.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a className="skip-link" href="#main">
          Lewati ke konten utama
        </a>
        <MotionProvider>
          {children}
          <Suspense fallback={null}>
            <MobileBottomNav />
            <WhatsAppBagDrawer />
          </Suspense>
          <CommandPalette />
        </MotionProvider>
      </body>
    </html>
  );
}
