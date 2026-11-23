import type { Metadata } from "next";
import { Suspense } from "react";
import { getSession } from "@/lib/auth/session";
import { getKreatorList, getPublicKategori, getPublicLokasi } from "@/lib/api-client";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { KreatorDirectoryClient } from "@/components/kreator/KreatorDirectoryClient";
import { SkeletonCard } from "@/components/ui/StateViews";
import { formatRupiah } from "@/lib/validators";

export const metadata: Metadata = {
  title: "Galeri Kreator Lokal Semarang | Pasar Lokal Pintar",
  description:
    "Temukan fotografer produk, desainer logo dan kemasan, serta pembuat konten promosi lokal Semarang untuk membantu UMKM naik kelas tanpa potongan komisi.",
};

async function KreatorDirectoryData() {
  const [session, creators, categories, locations] = await Promise.all([
    getSession(),
    getKreatorList().catch(() => []),
    getPublicKategori("KREATOR").catch(() => []),
    getPublicLokasi().catch(() => []),
  ]);

  const availableCount = creators.filter((k) => k.kapasitasTersedia).length;
  const minRate =
    creators.length > 0 ? Math.min(...creators.map((k) => k.hargaMulai)) : 150000;

  return (
    <>
      <PublicNavbar currentUser={session} />
      <main id="main" className="flex-1 py-10 lg:py-14 bg-studio-hero">
        <div className="container-page relative z-10 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[var(--color-rule)] pb-7">
            <div className="max-w-[60ch] space-y-2">
              <p className="caption-4 text-[var(--color-accent)] font-semibold uppercase tracking-wide">
                Ekosistem Jasa Kreatif Semarang
              </p>
              <h1 className="heading-2 text-[var(--color-ink)]">
                Galeri Kreator dan Studio Lokal
              </h1>
              <p className="body-3 text-[var(--color-ink-2)]">
                Jelajahi karya nyata fotografer produk, desainer kemasan, dan pembuat konten di
                kota yang sama. UMKM bisa membandingkan tarif, estimasi hari, dan riwayat proyek
                secara transparan.
              </p>
            </div>

            <dl className="grid grid-cols-3 gap-4 surface-elevated px-5 py-4 shrink-0">
              <div>
                <dt className="caption-4">Studio aktif</dt>
                <dd className="heading-4 font-mono num text-[var(--color-accent)]">
                  {creators.length}
                </dd>
              </div>
              <div className="border-l border-[var(--color-rule)] pl-4">
                <dt className="caption-4">Slot terbuka</dt>
                <dd className="heading-4 font-mono num text-[var(--color-success)]">
                  {availableCount}
                </dd>
              </div>
              <div className="border-l border-[var(--color-rule)] pl-4">
                <dt className="caption-4">Tarif mulai</dt>
                <dd className="title-1 font-mono num text-[var(--color-ink)] mt-1">
                  {formatRupiah(minRate)}
                </dd>
              </div>
            </dl>
          </div>

          <KreatorDirectoryClient
            creators={creators}
            categories={categories}
            locations={locations}
          />
        </div>
      </main>
    </>
  );
}

export default function KreatorLokalPage() {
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
        <KreatorDirectoryData />
      </Suspense>
      <FooterMast />
    </div>
  );
}

