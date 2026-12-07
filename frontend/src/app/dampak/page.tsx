import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  Briefcase,
  CheckCircle,
  Palette,
  Star,
  Storefront,
} from "@phosphor-icons/react/dist/ssr";
import { getSession } from "@/lib/auth/session";
import { getDampakStats } from "@/lib/api-client";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { SkeletonRows } from "@/components/ui/StateViews";

export const metadata: Metadata = {
  title: "Laporan Dampak SDG 8 | Pasar Lokal Pintar",
  description:
    "Ringkasan transparan kolaborasi digitalisasi UMKM bersama kreator kreatif lokal (SDG 8).",
};

async function ImpactContent() {
  await connection();
  const [session, stats] = await Promise.all([
    getSession(),
    getDampakStats().catch(() => null),
  ]);

  const totalUmkm = stats?.totalUmkmTerverifikasi ?? stats?.totalUmkmVerified ?? 0;
  const totalKreator = stats?.totalKreatorTerverifikasi ?? stats?.totalKreatorVerified ?? 0;
  const totalPaket = stats?.totalPaketJasa ?? 0;
  const totalSelesai = stats?.totalKolaborasiSelesai ?? stats?.collaborationStats?.completed ?? 0;
  const avgRating = stats?.rataRataRating ?? stats?.collaborationStats?.avgRating ?? 0;

  return (
    <>
      <PublicNavbar currentUser={session} />
      <main id="main" className="flex-1 py-10 lg:py-14 bg-studio-hero">
        <div className="container-page space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
              SDG 8 &bull; Pertumbuhan Ekonomi Lokal Inklusif
            </p>
            <h1 className="heading-2 text-[var(--color-ink)]">
              Dampak Nyata Kolaborasi UMKM &amp; Kreator
            </h1>
            <p className="body-4 text-[var(--color-ink-2)]">
              Data langsung dari database platform: berapa banyak UMKM yang naik level dan kreator
              lokal yang menerima pesanan karya tanpa potongan komisi.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: "UMKM Terverifikasi", value: totalUmkm, icon: Storefront },
              { label: "Kreator Lokal", value: totalKreator, icon: Palette },
              { label: "Paket Jasa Aktif", value: totalPaket, icon: Briefcase },
              { label: "Kolaborasi Selesai", value: totalSelesai, icon: CheckCircle },
              {
                label: "Rata-rata Rating",
                value: avgRating > 0 ? `${avgRating.toFixed(1)} / 5` : "—",
                icon: Star,
              },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.label} className="card p-5 space-y-2">
                  <Icon size={20} weight="duotone" className="text-[var(--color-accent)]" />
                  <p className="heading-2 text-[var(--color-ink)] num">{m.value}</p>
                  <p className="caption-4 text-[var(--color-muted)]">{m.label}</p>
                </div>
              );
            })}
          </div>

          <div className="card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="title-3 text-[var(--color-ink)]">
                Siap bantu usahamu naik level hari ini?
              </h2>
              <p className="body-5 text-[var(--color-ink-2)]">
                Jelajahi katalog jasa kreator lokal atau daftarkan studio kreatifmu secara gratis.
              </p>
            </div>
            <Link href="/jasa" className="btn btn--primary btn--md no-underline shrink-0">
              <span>Lihat Katalog Jasa</span>
              <ArrowRight size={15} weight="bold" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}

export default function DampakPage() {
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
        <ImpactContent />
      </Suspense>
      <FooterMast />
    </div>
  );
}
