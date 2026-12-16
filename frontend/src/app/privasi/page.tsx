import type { Metadata } from "next";
import { Suspense } from "react";
import { getSession } from "@/lib/auth/session";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";

export const metadata: Metadata = {
  title: "Kebijakan Privasi | Pasar Lokal Pintar",
  description:
    "Prinsip pengumpulan data minimal, keamanan sesi HttpOnly, dan perlindungan privasi UMKM serta kreator di Pasar Lokal Pintar.",
};

async function NavSlot() {
  const session = await getSession();
  return <PublicNavbar currentUser={session} />;
}

export default function PrivasiPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<PublicNavbarSkeleton />}>
        <NavSlot />
      </Suspense>
      <main id="main" className="flex-1 py-16">
        <article className="container-page max-w-3xl space-y-6">
          <h1 className="heading-2 text-[var(--color-ink)]">Kebijakan Privasi</h1>
          <p className="body-3 text-[var(--color-ink-2)]">
            Pasar Lokal Pintar menerapkan prinsip pengumpulan data minimal untuk melindungi privasi
            pelaku usaha, kreator, dan pengunjung.
          </p>
          <div className="space-y-4 border-t border-[var(--color-rule)] pt-6">
            <h2 className="title-1 text-[var(--color-ink)]">Data yang Disimpan</h2>
            <p className="body-6 text-[var(--color-ink-2)]">
              Sistem hanya menyimpan data akun pelaku usaha (UMKM), profil portofolio dan paket
              jasa kreator lokal, brief permintaan jasa, penawaran kreator, serta riwayat kolaborasi
              tercatat. Sistem tidak menyimpan data pribadi pelanggan akhir UMKM maupun nomor kartu
              pembayaran.
            </p>
            <h2 className="title-1 text-[var(--color-ink)]">Keamanan Sesi</h2>
            <p className="body-6 text-[var(--color-ink-2)]">
              Kata sandi disimpan dalam bentuk hash satu arah, sedangkan sesi autentikasi dikelola
              menggunakan cookie HttpOnly dan SameSite Lax tanpa pelacak pihak ketiga.
            </p>
          </div>
        </article>
      </main>
      <FooterMast />
    </div>
  );
}

