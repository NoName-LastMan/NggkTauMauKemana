import { Suspense } from "react";
import Link from "next/link";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { Button } from "@/components/ui/Button";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<PublicNavbarSkeleton />}>
        <PublicNavbar currentUser={null} />
      </Suspense>
      <main id="main" className="flex-1 flex items-center py-20">
        <div className="container-page max-w-2xl space-y-5">
          <p className="font-mono text-[var(--text-sm)] text-[var(--color-muted)]">404</p>
          <h1 className="heading-2 text-[var(--color-ink)]">Halaman tidak ditemukan</h1>
          <p className="body-3 text-[var(--color-ink-2)]">
            Tautan etalase atau halaman yang Anda tuju mungkin sudah berpindah atau belum tersedia.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button href="/" variant="primary">
              Kembali ke Beranda
            </Button>
            <Link href="/etalase" className="btn btn--secondary">
              Cari Etalase UMKM
            </Link>
          </div>
        </div>
      </main>
      <FooterMast />
    </div>
  );
}

