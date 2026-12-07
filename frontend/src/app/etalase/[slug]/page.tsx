import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { getEtalaseDetail, type ApiUmkm } from "@/lib/api-client";
import { isValidStorefrontTheme } from "@/lib/storefront-themes";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { EtalaseDetailClient } from "@/components/etalase/EtalaseDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  let umkm: ApiUmkm | null = null;
  try {
    umkm = await getEtalaseDetail(slug);
  } catch {
    // fallback
  }

  if (!umkm || umkm.statusVerifikasi !== "TERVERIFIKASI") {
    return { title: "Etalase Tidak Ditemukan | Pasar Lokal Pintar" };
  }

  return {
    title: `${umkm.namaUsaha} | Etalase Pasar Lokal Pintar`,
    description: `${umkm.kategori?.nama || ""} di ${umkm.lokasi?.nama || ""}. ${umkm.deskripsi}`,
    openGraph: {
      title: umkm.namaUsaha,
      description: umkm.deskripsi,
    },
  };
}

async function EtalaseDetailLoader({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ tema?: string }>;
}) {
  const [{ slug }, resolvedSearch, session] = await Promise.all([
    params,
    searchParams ?? Promise.resolve(undefined),
    getSession(),
  ]);
  const umkm = await getEtalaseDetail(slug).catch(() => null);
  const previewTheme =
    resolvedSearch?.tema && isValidStorefrontTheme(resolvedSearch.tema)
      ? resolvedSearch.tema
      : undefined;

  // BR-08: Only verified UMKM storefronts can be viewed publicly
  if (!umkm || umkm.statusVerifikasi !== "TERVERIFIKASI") {
    notFound();
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: umkm.namaUsaha,
    description: umkm.deskripsi,
    url: `${siteUrl}/etalase/${umkm.slug}`,
    image: umkm.fotoSampul.startsWith("http") ? umkm.fotoSampul : `${siteUrl}${umkm.fotoSampul}`,
    telephone: umkm.kontak,
    openingHours: umkm.jamBuka,
    address: {
      "@type": "PostalAddress",
      streetAddress: umkm.alamatLengkap,
      addressLocality: umkm.lokasi?.nama || "Semarang",
      addressCountry: "ID",
    },
    ...(umkm.produk && umkm.produk.length > 0
      ? {
          makesOffer: umkm.produk.slice(0, 8).map((p) => ({
            "@type": "Offer",
            priceCurrency: "IDR",
            price: p.harga,
            itemOffered: {
              "@type": "Product",
              name: p.nama,
              description: p.deskripsi,
            },
          })),
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(localBusinessJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PublicNavbar currentUser={session} />
      <main id="main" className="flex-1 py-10 lg:py-14">
        <div className="container-page">
          <EtalaseDetailClient
            umkm={{
              id: umkm.id,
              slug: umkm.slug,
              namaUsaha: umkm.namaUsaha,
              deskripsi: umkm.deskripsi,
              kategoriNama: umkm.kategori?.nama || "-",
              kategoriSlug: umkm.kategori?.slug || "",
              temaEtalase: previewTheme ?? umkm.temaEtalase,
              isThemePreview: Boolean(previewTheme),
              lokasiNama: umkm.lokasi?.nama || "-",
              alamatLengkap: umkm.alamatLengkap,
              jamBuka: umkm.jamBuka,
              kontak: umkm.kontak,
              fotoSampul: umkm.fotoSampul,
              jumlahKunjungan: umkm.jumlahKunjungan,
              produk: (umkm.produk || []).map((p) => ({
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
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ tema?: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<PublicNavbarSkeleton />}>
        <EtalaseDetailLoader params={params} searchParams={searchParams} />
      </Suspense>
      <FooterMast />
    </div>
  );
}
