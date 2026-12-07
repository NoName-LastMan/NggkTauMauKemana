import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckCircle, MapPin, Storefront, Tag } from "@phosphor-icons/react/dist/ssr";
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
    jumlahKunjungan: u.jumlahKunjungan ?? 0,
    hargaMulai: u.produk && u.produk.length > 0 ? Math.min(...u.produk.map((p) => p.harga)) : null,
  }));

  const totalProduk = cards.reduce((acc, item) => acc + item.jumlahProduk, 0);

  return (
    <>
      <PublicNavbar currentUser={session} />
      <main id="main" className="catalog-sky-scope flex-1 py-8 lg:py-12 bg-[var(--color-paper)]">
        <div className="container-page space-y-8">
          <section
            aria-label="Ringkasan katalog etalase UMKM"
            className="catalog-hero-band p-6 sm:p-8 lg:p-10 space-y-6"
          >
            <div className="catalog-strata-bar" aria-hidden="true" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-pill)] catalog-badge-crisp caption-4 font-semibold">
                    <CheckCircle size={14} weight="fill" aria-hidden="true" />
                    <span>Katalog Terverifikasi Semarang</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-pill)] catalog-badge-mist caption-4 font-semibold">
                    <span>Komisi 0%</span>
                  </span>
                </div>

                <h1 className="heading-2 text-[var(--sky-elevated)]">
                  Etalase UMKM Lokal Terverifikasi
                </h1>
                <p className="body-3 text-[var(--sky-6)] max-w-[54ch]">
                  Temukan kuliner, minuman, wastra, dan kriya Semarang lalu hubungi pemiliknya langsung.
                </p>
              </div>

              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="catalog-hero-tile p-2.5 sm:p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-1 text-[var(--sky-5)]">
                      <span className="caption-5 text-[var(--sky-6)]">Gerai</span>
                      <Storefront size={15} weight="duotone" className="shrink-0" aria-hidden="true" />
                    </div>
                    <p className="heading-4 font-mono num text-[var(--sky-elevated)]">
                      {cards.length}
                    </p>
                  </div>

                  <div className="catalog-hero-tile p-2.5 sm:p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-1 text-[var(--sky-5)]">
                      <span className="caption-5 text-[var(--sky-6)]">Produk</span>
                      <Tag size={15} weight="duotone" className="shrink-0" aria-hidden="true" />
                    </div>
                    <p className="heading-4 font-mono num text-[var(--sky-elevated)]">
                      {totalProduk}
                    </p>
                  </div>

                  <div className="catalog-hero-tile p-2.5 sm:p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-1 text-[var(--sky-5)]">
                      <span className="caption-5 text-[var(--sky-6)]">Area</span>
                      <MapPin size={15} weight="duotone" className="shrink-0" aria-hidden="true" />
                    </div>
                    <p className="heading-4 font-mono num text-[var(--sky-elevated)]">
                      {locations.length}
                    </p>
                  </div>
                </div>

                <div
                  className="catalog-hero-tile px-3.5 py-2.5 flex items-center justify-between gap-3 sm:col-span-3 lg:col-span-1"
                  aria-hidden="true"
                >
                  <span className="caption-5 text-[var(--sky-6)]">Spektrum Langit</span>
                  <div className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-full bg-[var(--sky-1)] ring-1 ring-[var(--sky-5)]" />
                    <span className="h-3 w-3 rounded-full bg-[var(--sky-2)] ring-1 ring-[var(--sky-5)]" />
                    <span className="h-3 w-3 rounded-full bg-[var(--sky-3)] ring-1 ring-[var(--sky-6)]" />
                    <span className="h-3 w-3 rounded-full bg-[var(--sky-4)]" />
                    <span className="h-3 w-3 rounded-full bg-[var(--sky-5)]" />
                    <span className="h-3 w-3 rounded-full bg-[var(--sky-6)]" />
                    <span className="h-3 w-3 rounded-full bg-[var(--sky-7)]" />
                  </div>
                </div>
              </div>
            </div>
          </section>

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
