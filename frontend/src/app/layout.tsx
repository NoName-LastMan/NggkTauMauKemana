import type { Metadata } from "next";
import { Suspense } from "react";
import localFont from "next/font/local";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  style: "normal",
  display: "swap",
});

const geistMono = localFont({
  src: "./fonts/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  style: "normal",
  display: "swap",
});

const plusJakarta = localFont({
  src: "./fonts/PlusJakartaSans-Variable.woff2",
  variable: "--font-jakarta",
  weight: "200 800",
  style: "normal",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Pasar Lokal Pintar | Bantu UMKM Naik Level Bersama Kreator Lokal",
  description:
    "Platform kolaborasi yang membantu UMKM naik level lewat jasa foto produk, desain logo, kemasan, dan konten promosi dari kreator lokal terverifikasi.",
  openGraph: {
    title: "Pasar Lokal Pintar | Bantu UMKM Naik Level Bersama Kreator Lokal",
    description:
      "Hubungkan UMKM dengan kreator kreatif lokal untuk foto produk, branding, kemasan, dan konten promosi yang siap bersaing.",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/images/hero-umkm-kopi.jpg",
        width: 1200,
        height: 896,
        alt: "Kolaborasi UMKM dan Kreator Lokal Pasar Lokal Pintar",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pasar Lokal Pintar | Bantu UMKM Naik Level Bersama Kreator Lokal",
    description:
      "Hubungkan UMKM dengan kreator kreatif lokal untuk foto produk, branding, kemasan, dan konten promosi.",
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
            <CommandPalette />
          </Suspense>
        </MotionProvider>
      </body>
    </html>
  );
}
