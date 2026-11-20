import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  getDampakStats,
  getPublicKategori,
  getPublicLokasi,
  type ApiDampakStats,
} from "@/lib/api-client";
import {
  ExecutiveReportClient,
  type ExecutiveReportData,
} from "@/components/impact/ExecutiveReportClient";
import { SkeletonRows } from "@/components/ui/StateViews";

export const metadata: Metadata = {
  title: "Laporan Dampak Eksekutif SDG 8 | Pasar Lokal Pintar",
  description:
    "Dokumen ringkasan eksekutif siap cetak (PDF) dan dapat dibagikan mengenai capaian UMKM lokal, kolaborasi kreator, dan transparansi keputusan SAW.",
};

function formatWibDate(date: Date): { label: string; docCode: string } {
  const label =
    new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      dateStyle: "long",
      timeStyle: "short",
    }).format(date) + " WIB";

  const wib = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const yyyy = wib.getUTCFullYear();
  const mm = String(wib.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(wib.getUTCDate()).padStart(2, "0");
  return { label, docCode: `PLP-SDG8-${yyyy}${mm}${dd}` };
}

async function ExecutiveReportLoader({
  searchParams,
}: {
  searchParams: Promise<{ tujuan?: string; periode?: string }>;
}) {
  await connection();
  const [sp, stats, kategoriUmkm, lokasiAll] = await Promise.all([
    searchParams,
    getDampakStats().catch(
      (): ApiDampakStats => ({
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
      })
    ),
    getPublicKategori("UMKM").catch(() => []),
    getPublicLokasi().catch(() => []),
  ]);

  const umkmAktifList = stats.umkms || [];
  const kreatorAktifList = stats.kreators || [];
  const totalKunjungan = umkmAktifList.reduce((acc, u) => acc + (u.jumlahKunjungan || 0), 0);
  const totalProdukAktif = umkmAktifList.reduce(
    (acc, u) => acc + (u.produkAktifCount ?? u.produk?.length ?? 0),
    0
  );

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

  const { label: diperbaruiLabel, docCode } = formatWibDate(new Date());

  const reportData: ExecutiveReportData = {
    docCode,
    diperbaruiLabel,
    initialTujuan:
      (typeof sp.tujuan === "string" && sp.tujuan.trim()) ||
      "Dewan Juri Techcomfest 2027 & Mitra Pendamping UMKM",
    initialPeriode:
      (typeof sp.periode === "string" && sp.periode.trim()) || "Laporan Aktual Berjalan",
    umkmAktif: stats.totalUmkmVerified || 0,
    umkmMenunggu: stats.totalUmkmPending || 0,
    kreatorAktif: stats.totalKreatorVerified || 0,
    totalProdukAktif,
    permintaanTotal: stats.totalBriefs || 0,
    permintaanTerpenuhi: stats.fulfilledBriefs || 0,
    totalKunjungan,
    totalKeputusanSaw: stats.totalDecisions || 0,
    keputusanSesuaiSaran: stats.adheredDecisions || 0,
    totalEstimasiStok: stats.totalEstimasiStok || 0,
    visitChannels: stats.visitChannels || { qr: 0, direktori: 0, tautan: 0 },
    collaborationStats: stats.collaborationStats || {
      totalRecorded: 0,
      completed: 0,
      cancelled: 0,
      avgRating: 0,
    },
    supplierOutcomes: stats.supplierOutcomes || {
      evaluated: 0,
      sesuaiHarapan: 0,
      avgRating: 0,
    },
    sawWeightProfile: stats.sawWeightProfile || {
      kreatorSamples: 0,
      supplierSamples: 0,
      kreator: { harga: 0, rating: 0, kesesuaian: 0 },
      supplier: { harga: 0, kualitas: 0, waktu: 0 },
    },
    perKategori,
    perLokasi,
  };

  return <ExecutiveReportClient data={reportData} />;
}

export default function ExecutiveImpactReportPage({
  searchParams,
}: {
  searchParams: Promise<{ tujuan?: string; periode?: string }>;
}) {
  return (
    <div className="min-h-screen bg-[var(--color-paper)] py-8 sm:py-10">
      <main id="main" className="container-page max-w-5xl">
        <Suspense fallback={<SkeletonRows rows={8} />}>
          <ExecutiveReportLoader searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

