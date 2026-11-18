import type { Metadata } from "next";
import { Suspense } from "react";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { EtalaseDetailClient } from "@/components/etalase/EtalaseDetailClient";

async function getCachedUmkmMetadata(slug: string) {
  "use cache";
  cacheLife("minutes");
  return prisma.umkm.findUnique({
    where: { slug },
    include: { kategori: true, lokasi: true },
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const umkm = await getCachedUmkmMetadata(slug);

  if (!umkm || umkm.statusVerifikasi !== "TERVERIFIKASI") {
    return { title: "Etalase Tidak Ditemukan | Pasar Lokal Pintar" };
  }

  return {
    title: `${umkm.namaUsaha} | Etalase Pasar Lokal Pintar`,
    description: `${umkm.kategori.nama} di ${umkm.lokasi.nama}. ${umkm.deskripsi}`,
    openGraph: {
      title: umkm.namaUsaha,
      description: umkm.deskripsi,
      images: [umkm.fotoSampul],
    },
  };
}

async function EtalaseDetailLoader({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [session, umkm] = await Promise.all([
    getSession(),
    prisma.umkm.findUnique({
      where: { slug },
      include: {
        kategori: true,
        lokasi: true,
        produk: { where: { tersedia: true }, orderBy: { dibuatPada: "asc" } },
      },
    }),
  ]);

  // BR-08: Only verified UMKM storefronts can be viewed publicly
  if (!umkm || umkm.statusVerifikasi !== "TERVERIFIKASI") {
    notFound();
  }

  return (
    <>
      <PublicNavbar currentUser={session} />
      <main id="main" className="flex-1 py-10 lg:py-14">
        <div className="container-page">
          <EtalaseDetailClient
            umkm={{
              id: umkm.id,
              slug: umkm.slug,
              namaUsaha: umkm.namaUsaha,
              deskripsi: umkm.deskripsi,
              kategoriNama: umkm.kategori.nama,
              lokasiNama: umkm.lokasi.nama,
              alamatLengkap: umkm.alamatLengkap,
              jamBuka: umkm.jamBuka,
              kontak: umkm.kontak,
              fotoSampul: umkm.fotoSampul,
              jumlahKunjungan: umkm.jumlahKunjungan,
              produk: umkm.produk.map((p) => ({
                id: p.id,
                nama: p.nama,
                harga: p.harga,
                deskripsi: p.deskripsi,
                foto: p.foto,
              })),
            }}
          />
        </div>
      </main>
    </>
  );
}

export default function EtalaseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<PublicNavbarSkeleton />}>
        <EtalaseDetailLoader params={params} />
      </Suspense>
      <FooterMast />
    </div>
  );
}

