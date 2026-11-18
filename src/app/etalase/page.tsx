import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { EtalaseDirectoryClient, type PublicUmkmCard } from "@/components/etalase/EtalaseDirectoryClient";
import { SkeletonCard } from "@/components/ui/StateViews";

async function DirectoryData() {
  const [session, umkms, categories, locations] = await Promise.all([
    getSession(),
    prisma.umkm.findMany({
      where: { statusVerifikasi: "TERVERIFIKASI" },
      include: {
        kategori: true,
        lokasi: true,
        produk: { where: { tersedia: true }, select: { harga: true } },
      },
      orderBy: { jumlahKunjungan: "desc" },
    }),
    prisma.kategori.findMany({ where: { untuk: "UMKM" }, orderBy: { nama: "asc" } }),
    prisma.lokasi.findMany({ orderBy: { nama: "asc" } }),
  ]);

  const cards: PublicUmkmCard[] = umkms.map((u) => ({
    id: u.id,
    slug: u.slug,
    namaUsaha: u.namaUsaha,
    deskripsi: u.deskripsi,
    fotoSampul: u.fotoSampul,
    jamBuka: u.jamBuka,
    kategoriNama: u.kategori.nama,
    kategoriSlug: u.kategori.slug,
    lokasiNama: u.lokasi.nama,
    lokasiId: u.lokasi.id,
    jumlahProduk: u.produk.length,
    hargaMulai: u.produk.length > 0 ? Math.min(...u.produk.map((p) => p.harga)) : null,
  }));

  return (
    <>
      <PublicNavbar currentUser={session} />
      <main id="main" className="flex-1 py-10 lg:py-14">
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
            <main id="main" className="flex-1 py-12">
              <div className="container-page grid grid-cols-1 md:grid-cols-3 gap-6">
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

