import type { Metadata } from "next";
import { Suspense } from "react";
import { getSession } from "@/lib/auth/session";
import { getEtalaseList, getPublicKategori, getPublicLokasi } from "@/lib/api-client";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { EtalaseDirectoryClient, type PublicUmkmCard } from "@/components/etalase/EtalaseDirectoryClient";
import { SkeletonCard } from "@/components/ui/StateViews";

export const metadata: Metadata = {
  title: "Etalase UMKM Lokal Terverifikasi | Pasar Lokal Pintar",
  description:
    "Jelajahi katalog produk kuliner, minuman, wastra, dan kriya dari UMKM lokal terverifikasi lalu hubungi pemilik usaha secara langsung.",
};

async function DirectoryData() {
  const [session, umkms, categories, locations] = await Promise.all([
    getSession(),
    getEtalaseList().catch(() => []),
    getPublicKategori("UMKM").catch(() => []),
    getPublicLokasi().catch(() => []),
  ]);

  const cards: PublicUmkmCard[] = umkms.map((u) => ({
    id: u.id,
    slug: u.slug,
    namaUsaha: u.namaUsaha,
    deskripsi: u.deskripsi,
    fotoSampul: u.fotoSampul,
    jamBuka: u.jamBuka,
    kategoriNama: u.kategori?.nama || "-",
    kategoriSlug: u.kategori?.slug || "-",
    lokasiNama: u.lokasi?.nama || "-",
    lokasiId: u.lokasi?.id || "",
    jumlahProduk: u.produk?.length || 0,
    hargaMulai: u.produk && u.produk.length > 0 ? Math.min(...u.produk.map((p) => p.harga)) : null,
  }));

  return (
    <>
      <PublicNavbar currentUser={session} />
      <main id="main" className="flex-1 py-10 lg:py-14 bg-studio-hero">
        <div className="container-page space-y-8">
          <div className="max-w-[58ch] space-y-2">
            <h1 className="heading-2 text-[var(--color-ink)]">Etalase UMKM Lokal Terverifikasi</h1>
            <p className="body-3 text-[var(--color-ink-2)]">
              Temukan produk kuliner, minuman, wastra, dan kriya di sekitar Anda lalu hubungi
              pemilik usaha secara langsung tanpa perantara transaksi.
            </p>
          </div>

          <EtalaseDirectoryClient
            items={cards}
            categories={categories}
            locations={locations}
          />
        </div>
      </main>
    </>
  );
}

export default function EtalasePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense
        fallback={
          <>
            <PublicNavbarSkeleton />
            <main className="flex-1 container-page py-12">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            </main>
          </>
        }
      >
        <DirectoryData />
      </Suspense>
      <FooterMast />
    </div>
  );
}
