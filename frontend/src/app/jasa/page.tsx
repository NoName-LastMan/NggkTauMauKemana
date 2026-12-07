import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { getSession } from "@/lib/auth/session";
import { getJasaCatalog, getPublicKategori, getPublicLokasi } from "@/lib/api-client";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { JasaCatalogClient } from "@/components/jasa/JasaCatalogClient";
import { SkeletonRows } from "@/components/ui/StateViews";

export const metadata: Metadata = {
  title: "Katalog Jasa Kreator Lokal | Pasar Lokal Pintar",
  description:
    "Temukan jasa foto produk, desain logo, kemasan, dan konten promosi dari kreator lokal terverifikasi untuk membantu UMKM naik level.",
};

async function JasaCatalogContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kategori?: string }>;
}) {
  await connection();
  const params = await searchParams;
  const [session, items, kategoris, lokasis] = await Promise.all([
    getSession(),
    getJasaCatalog().catch(() => []),
    getPublicKategori("KREATOR").catch(() => []),
    getPublicLokasi().catch(() => []),
  ]);

  return (
    <>
      <PublicNavbar currentUser={session} />
      <main id="main" className="flex-1 py-8 lg:py-12 bg-studio-hero">
        <div className="container-page space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
                Katalog Jasa Kreator Lokal
              </p>
              <h1 className="heading-2 text-[var(--color-ink)]">
                Pilih bantuan kreatif untuk naikkan level usahamu
              </h1>
              <p className="body-4 text-[var(--color-ink-2)]">
                Pesan paket jasa langsung atau gunakan tombol <strong>Urutkan Paling Cocok</strong>{" "}
                agar sistem membantu memilihkan kreator sesuai prioritasmu.
              </p>
            </div>

            {session?.peran === "UMKM" ? (
              <Link href="/umkm/brief/baru" className="btn btn--secondary btn--md no-underline shrink-0">
                <span>Punya Kebutuhan Khusus? Buat Brief</span>
                <ArrowRight size={15} weight="bold" aria-hidden="true" />
              </Link>
            ) : !session ? (
              <Link href="/daftar" className="btn btn--secondary btn--md no-underline shrink-0">
                <span>Daftar UMKM untuk Mulai Pesan</span>
                <ArrowRight size={15} weight="bold" aria-hidden="true" />
              </Link>
            ) : null}
          </div>

          <JasaCatalogClient
            initialItems={items}
            kategoris={kategoris}
            lokasis={lokasis}
            initialQuery={params.q || ""}
            initialKategori={params.kategori || ""}
          />
        </div>
      </main>
    </>
  );
}

export default function JasaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kategori?: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense
        fallback={
          <>
            <PublicNavbarSkeleton />
            <main className="flex-1 container-page py-12">
              <SkeletonRows rows={6} />
            </main>
          </>
        }
      >
        <JasaCatalogContent searchParams={searchParams} />
      </Suspense>
      <FooterMast />
    </div>
  );
}
