import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getDampakStats, getPublicKategori, getPublicLokasi } from "@/lib/api-client";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import {
  ImpactDashboardClient,
  type ImpactSummaryData,
} from "@/components/impact/ImpactDashboardClient";
import { SkeletonRows } from "@/components/ui/StateViews";

export const metadata: Metadata = {
  title: "Dashboard Dampak Nyata Ekonomi Lokal | Pasar Lokal Pintar",
  description:
    "Data agregat transparan etalase UMKM terverifikasi, kolaborasi kreator lokal, klaster kecamatan, dan keputusan usaha berbasis metode SAW.",
};

function formatWibStamp(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "long",
    timeStyle: "short",
  }).format(date) + " WIB";
}

async function ImpactContent() {
  await connection();
  const [
    session,
    stats,
    kategoriUmkm,
    lokasiAll,
  ] = await Promise.all([
    getSession(),
    getDampakStats().catch(() => ({
      totalUmkmVerified: 0,
      totalUmkmPending: 0,
      totalKreatorVerified: 0,
      totalBriefs: 0,
      fulfilledBriefs: 0,
      totalDecisions: 0,
      adheredDecisions: 0,
      totalEstimasiStok: 0,
      umkms: [],
      kreators: [],
    })),
    getPublicKategori("UMKM").catch(() => []),
    getPublicLokasi().catch(() => []),
  ]);

  const umkmAktifList = stats.umkms || [];
  const kreatorAktifList = stats.kreators || [];

  const totalKunjungan = umkmAktifList.reduce((acc, u) => acc + (u.jumlahKunjungan || 0), 0);

  const perKategori = (kategoriUmkm || []).map((kat) => {
    const items = umkmAktifList.filter((u) => u.kategoriId === kat.id);
    return {
      id: kat.id,
      nama: kat.nama,
      umkmAktif: items.length,
      kunjungan: items.reduce((acc, u) => acc + (u.jumlahKunjungan || 0), 0),
      produkAktif: items.reduce(
        (acc, u) => acc + (u.produkAktifCount ?? u.produk?.length ?? 0),
        0
      ),
    };
  });

  const perLokasi = (lokasiAll || []).map((loc) => {
    const uList = umkmAktifList.filter((u) => u.lokasiId === loc.id);
    const kList = kreatorAktifList.filter((k) => k.lokasiId === loc.id);
    return {
      id: loc.id,
      nama: loc.nama,
      kota: loc.kota,
      umkmAktif: uList.length,
      kreatorAktif: kList.length,
      kunjungan: uList.reduce((acc, u) => acc + (u.jumlahKunjungan || 0), 0),
    };
  });

  const data: ImpactSummaryData = {
    umkmAktif: stats.totalUmkmVerified || 0,
    umkmMenunggu: stats.totalUmkmPending || 0,
    kreatorAktif: stats.totalKreatorVerified || 0,
    permintaanTotal: stats.totalBriefs || 0,
    permintaanTerpenuhi: stats.fulfilledBriefs || 0,
    totalKunjungan,
    totalKeputusanSaw: stats.totalDecisions || 0,
    keputusanSesuaiSaran: stats.adheredDecisions || 0,
    totalEstimasiStok: stats.totalEstimasiStok || 0,
    diperbaruiLabel: formatWibStamp(new Date()),
    perKategori,
    perLokasi,
  };

  return (
    <>
      <PublicNavbar currentUser={session} />
      <main id="main" className="flex-1 py-10 lg:py-14 bg-studio-hero">
        <div className="container-page space-y-8">
          <div className="max-w-[65ch] space-y-2">
            <h1 className="heading-2 text-[var(--color-ink)]">Dashboard Dampak Nyata Pasar Lokal</h1>
            <p className="body-3 text-[var(--color-ink-2)]">
              Agregat transparan pergerakan ekonomi lokal: etalase aktif, kolaborasi jasa kreatif,
              dan keputusan berbasis data terstruktur tanpa klaim sepihak.
            </p>
          </div>

          <ImpactDashboardClient data={data} />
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
              <SkeletonRows rows={8} />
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
