import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { MotionProvider } from "@/components/providers/MotionProvider";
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

export const metadata: Metadata = {
  title: "Pasar Lokal Pintar | Etalase UMKM dan Keputusan Usaha Terukur",
  description:
    "Platform penghubung UMKM lokal, pembeli sekitar, dan kreator kreatif lokal dengan etalase digital serta rekomendasi metode SAW yang dapat ditelusuri.",
  openGraph: {
    title: "Pasar Lokal Pintar",
    description:
      "Etalase digital UMKM lokal, bursa kreator terukur, dan keputusan supplier berbasis metode SAW.",
    locale: "id_ID",
    type: "website",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a className="skip-link" href="#main">
          Lewati ke konten utama
        </a>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
