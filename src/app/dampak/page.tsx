import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { ImpactDashboardClient, type ImpactSummaryData } from "@/components/impact/ImpactDashboardClient";
import { SkeletonRows } from "@/components/ui/StateViews";

const BULAN_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function formatWibStamp(date: Date): string {
  const wib = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const dd = String(wib.getUTCDate()).padStart(2, "0");
  const mm = BULAN_ID[wib.getUTCMonth()] ?? "Jan";
  const yyyy = wib.getUTCFullYear();
  const hh = String(wib.getUTCHours()).padStart(2, "0");
  const min = String(wib.getUTCMinutes()).padStart(2, "0");
  return `${dd} ${mm} ${yyyy}, ${hh}.${min} WIB`;
}

async function ImpactContent() {
  await connection();
  const [
    session,
    umkmAktifList,
    umkmMenunggu,
    kreatorAktifList,
    permintaanTotal,
    permintaanTerpenuhi,
    totalKeputusanSaw,
    keputusanSesuaiSaran,
    totalEstimasiStok,
    kategoriUmkm,
    lokasiAll,
  ] = await Promise.all([
    getSession(),
    prisma.umkm.findMany({
      where: { statusVerifikasi: "TERVERIFIKASI" },
      select: {
        id: true,
        kategoriId: true,
        lokasiId: true,
        jumlahKunjungan: true,
        _count: { select: { produk: true } },
      },
    }),
    prisma.umkm.count({ where: { statusVerifikasi: "MENUNGGU" } }),
    prisma.kreator.findMany({
      where: { statusVerifikasi: "TERVERIFIKASI" },
      select: { id: true, lokasiId: true },
    }),
    prisma.permintaanJasa.count(),
    prisma.permintaanJasa.count({ where: { status: { in: ["DIPILIH", "SELESAI"] } } }),
    prisma.logKeputusan.count(),
    prisma.logKeputusan.count({ where: { berbedaDariSaran: false } }),
    prisma.estimasiStok.count(),
    prisma.kategori.findMany({ where: { untuk: "UMKM" }, orderBy: { nama: "asc" } }),
    prisma.lokasi.findMany({ orderBy: { nama: "asc" } }),
  ]);

  const totalKunjungan = umkmAktifList.reduce((acc, u) => acc + u.jumlahKunjungan, 0);

  const perKategori = kategoriUmkm.map((kat) => {
    const items = umkmAktifList.filter((u) => u.kategoriId === kat.id);
    return {
      id: kat.id,
      nama: kat.nama,
      umkmAktif: items.length,
      kunjungan: items.reduce((acc, u) => acc + u.jumlahKunjungan, 0),
      produkAktif: items.reduce((acc, u) => acc + u._count.produk, 0),
    };
  });

  const perLokasi = lokasiAll.map((loc) => {
    const uList = umkmAktifList.filter((u) => u.lokasiId === loc.id);
    const kList = kreatorAktifList.filter((k) => k.lokasiId === loc.id);
    return {
      id: loc.id,
      nama: loc.nama,
      kota: loc.kota,
      umkmAktif: uList.length,
      kreatorAktif: kList.length,
      kunjungan: uList.reduce((acc, u) => acc + u.jumlahKunjungan, 0),
    };
  });

  const data: ImpactSummaryData = {
    umkmAktif: umkmAktifList.length,
    umkmMenunggu,
    kreatorAktif: kreatorAktifList.length,
    permintaanTotal,
    permintaanTerpenuhi,
    totalKunjungan,
    totalKeputusanSaw,
    keputusanSesuaiSaran,
    totalEstimasiStok,
    diperbaruiLabel: formatWibStamp(new Date()),
    perKategori,
    perLokasi,
  };

  return (
    <>
      <PublicNavbar currentUser={session} />
      <main id="main" className="flex-1 py-10 lg:py-14">
        <div className="container-page space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--color-rule)] pb-6">
            <div className="max-w-[62ch] space-y-2">
              <Link
                href="/"
                className="no-print inline-flex items-center gap-1.5 min-h-[36px] body-5 text-[var(--color-ink-2)] no-underline hover:text-[var(--color-ink)]"
              >
                <ArrowLeft size={16} weight="regular" aria-hidden="true" />
                <span>Kembali ke Beranda</span>
              </Link>
              <h1 className="heading-2 text-[var(--color-ink)]">
                Dashboard Dampak Ekonomi Lokal
              </h1>
              <p className="body-3 text-[var(--color-ink-2)]">
                Pantau pertumbuhan UMKM terkurasi, kolaborasi kreator jasa lokal, kunjungan etalase
                digital, serta transparansi keputusan terstruktur secara terbuka.
              </p>
            </div>
          </div>

          <ImpactDashboardClient data={data} />
        </div>
      </main>
    </>
  );
}

export default function ImpactDashboardPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-paper)]">
      <Suspense
        fallback={
          <div className="container-page py-16 flex-1">
            <SkeletonRows rows={6} />
          </div>
        }
      >
        <ImpactContent />
      </Suspense>
      <FooterMast />
    </div>
  );
}

