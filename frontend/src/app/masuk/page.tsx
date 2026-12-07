import type { Metadata } from "next";
import { Suspense } from "react";
import { getSession } from "@/lib/auth/session";
import { getPublicKategori, getPublicLokasi } from "@/lib/api-client";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { AuthClient } from "@/components/auth/AuthClient";

export const metadata: Metadata = {
  title: "Masuk Akun | Pasar Lokal Pintar",
  description:
    "Masuk ke ruang kerja UMKM, Kreator Lokal, atau Admin Kurator di Pasar Lokal Pintar.",
};

async function AuthContent({ mode }: { mode: "masuk" | "daftar" }) {
  const [session, categories, locations] = await Promise.all([
    getSession(),
    getPublicKategori().catch(() => []),
    getPublicLokasi().catch(() => []),
  ]);

  return (
    <>
      <PublicNavbar currentUser={session} />
      <main id="main" className="flex-1 py-8 sm:py-12 lg:py-14 halo-canvas">
        <div className="container-page">
          <AuthClient initialMode={mode} categories={categories} locations={locations} />
        </div>
      </main>
    </>
  );
}

export default function MasukPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<PublicNavbarSkeleton />}>
        <AuthContent mode="masuk" />
      </Suspense>
      <FooterMast />
    </div>
  );
}
