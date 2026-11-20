import type { Metadata } from "next";
import { Suspense } from "react";
import { ShieldWarning } from "@phosphor-icons/react/dist/ssr";
import { getSession } from "@/lib/auth/session";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Akses Dibatasi | Pasar Lokal Pintar",
  robots: { index: false, follow: false },
};

async function NavSlot() {
  const session = await getSession();
  return <PublicNavbar currentUser={session} />;
}

export default function AksesDitolakPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<PublicNavbarSkeleton />}>
        <NavSlot />
      </Suspense>
      <main id="main" className="flex-1 flex items-center py-20">
        <div className="container-page max-w-xl space-y-5">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-[10px] bg-[var(--color-error-subtle)] text-[var(--color-error)]">
            <ShieldWarning size={24} weight="regular" aria-hidden="true" />
          </span>
          <h1 className="heading-3 text-[var(--color-ink)]">
            Akses halaman dibatasi sesuai peran akun
          </h1>
          <p className="body-3 text-[var(--color-ink-2)]">
            Sesuai aturan pemisahan peran, kreator tidak dapat mengakses data supplier atau stok
            internal UMKM, dan admin tidak dapat menetapkan keputusan usaha milik UMKM.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button href="/" variant="primary">
              Kembali ke Beranda
            </Button>
            <Button href="/masuk" variant="secondary">
              Ganti Akun
            </Button>
          </div>
        </div>
      </main>
      <FooterMast />
    </div>
  );
}

