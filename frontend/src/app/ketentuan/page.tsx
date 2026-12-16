import type { Metadata } from "next";
import { Suspense } from "react";
import { getSession } from "@/lib/auth/session";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";

export const metadata: Metadata = {
  title: "Ketentuan Layanan | Pasar Lokal Pintar",
  description:
    "Ketentuan penggunaan etalase informasi UMKM dan sistem pendukung keputusan SAW tanpa transaksi perantara di Pasar Lokal Pintar.",
};

async function NavSlot() {
  const session = await getSession();
  return <PublicNavbar currentUser={session} />;
}

export default function KetentuanPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<PublicNavbarSkeleton />}>
        <NavSlot />
      </Suspense>
      <main id="main" className="flex-1 py-16">
        <article className="container-page max-w-3xl space-y-6">
          <h1 className="heading-2 text-[var(--color-ink)]">Ketentuan Layanan</h1>
          <p className="body-3 text-[var(--color-ink-2)]">
            Pasar Lokal Pintar berperan sebagai platform kolaborasi UMKM dengan kreator kreatif
            lokal dan pendukung keputusan terstruktur (SAW), bukan perantara transaksi keuangan.
          </p>
          <div className="space-y-4 border-t border-[var(--color-rule)] pt-6">
            <h2 className="title-1 text-[var(--color-ink)]">Tanpa Transaksi di Dalam Sistem</h2>
            <p className="body-6 text-[var(--color-ink-2)]">
              Seluruh kesepakatan harga, ruang lingkup revisi, maupun pembayaran jasa kreator
              dilakukan langsung antar pihak di luar sistem dengan 0% komisi platform.
            </p>
            <h2 className="title-1 text-[var(--color-ink)]">Keputusan Akhir di Tangan Pemilik</h2>
            <p className="body-6 text-[var(--color-ink-2)]">
              Skor peringkat Simple Additive Weighting bersifat rekomendasi pendukung. Pemilik UMKM
              tetap memegang kendali penuh atas pilihan akhir yang ditetapkan.
            </p>
          </div>
        </article>
      </main>
      <FooterMast />
    </div>
  );
}

