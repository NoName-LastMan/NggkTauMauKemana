import type { Metadata } from "next";
import { Suspense } from "react";
import { getSession } from "@/lib/auth/session";
import { getPublicKategori, getPublicLokasi } from "@/lib/api-client";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { AuthClient } from "@/components/auth/AuthClient";

export const metadata: Metadata = {
  title: "Daftar Usaha UMKM atau Kreator Lokal | Pasar Lokal Pintar",
  description:
    "Daftarkan usaha UMKM atau profil studio kreator lokal Anda untuk kurasi verifikasi dan tampil di ekosistem Pasar Lokal Pintar.",
};

async function RegisterContent({
  searchParams,
}: {
  searchParams: Promise<{ peran?: string }>;
}) {
  const [sp, session, categories, locations] = await Promise.all([
    searchParams,
    getSession(),
    getPublicKategori().catch(() => []),
    getPublicLokasi().catch(() => []),
  ]);

  const initialPeran =
    sp.peran?.toUpperCase() === "KREATOR" ? ("KREATOR" as const) : ("UMKM" as const);

  return (
    <>
      <PublicNavbar currentUser={session} />
      <main id="main" className="flex-1 py-8 sm:py-12 lg:py-14 halo-canvas">
        <div className="container-page">
          <AuthClient
            initialMode="daftar"
            initialPeran={initialPeran}
            categories={categories}
            locations={locations}
          />
        </div>
      </main>
    </>
  );
}

export default function DaftarPage({
  searchParams,
}: {
  searchParams: Promise<{ peran?: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<PublicNavbarSkeleton />}>
        <RegisterContent searchParams={searchParams} />
      </Suspense>
      <FooterMast />
    </div>
  );
}
