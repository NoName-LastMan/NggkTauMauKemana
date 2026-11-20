"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Copy,
  Check,
  FileCsv,
  Printer,
  Scales,
  QrCode,
  Handshake,
  ShieldCheck,
} from "@phosphor-icons/react";
import { BrandMark } from "@/components/ui/BrandMark";
import { Button } from "@/components/ui/Button";
import { downloadCsvFile } from "@/lib/csv";

export interface ExecutiveReportData {
  docCode: string;
  diperbaruiLabel: string;
  initialTujuan: string;
  initialPeriode: string;
  umkmAktif: number;
  umkmMenunggu: number;
  kreatorAktif: number;
  totalProdukAktif: number;
  permintaanTotal: number;
  permintaanTerpenuhi: number;
  totalKunjungan: number;
  totalKeputusanSaw: number;
  keputusanSesuaiSaran: number;
  totalEstimasiStok: number;
  visitChannels: {
    qr: number;
    direktori: number;
    tautan: number;
  };
  collaborationStats: {
    totalRecorded: number;
    completed: number;
    cancelled: number;
    avgRating: number;
  };
  supplierOutcomes: {
    evaluated: number;
    sesuaiHarapan: number;
    avgRating: number;
  };
  sawWeightProfile: {
    kreatorSamples: number;
    supplierSamples: number;
    kreator: Record<string, number>;
    supplier: Record<string, number>;
  };
  perKategori: Array<{
    id: string;
    nama: string;
    umkmAktif: number;
    kunjungan: number;
    produkAktif: number;
  }>;
  perLokasi: Array<{
    id: string;
    nama: string;
    kota: string;
    umkmAktif: number;
    kreatorAktif: number;
    kunjungan: number;
  }>;
}

const CHANNEL_META = [
  { key: "qr" as const, label: "QR Meja Kasir & Kemasan" },
  { key: "direktori" as const, label: "Direktori Etalase Publik" },
  { key: "tautan" as const, label: "Tautan WhatsApp & Media Sosial" },
];

export function ExecutiveReportClient({ data }: { data: ExecutiveReportData }) {
  const router = useRouter();
  const pathname = usePathname();
  const [tujuan, setTujuan] = React.useState(data.initialTujuan);
  const [periode, setPeriode] = React.useState(data.initialPeriode);
  const [copiedLink, setCopiedLink] = React.useState(false);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const fulfillmentRate =
    data.permintaanTotal > 0
      ? Math.round((data.permintaanTerpenuhi / data.permintaanTotal) * 100)
      : 0;
  const sawAlignmentRate =
    data.totalKeputusanSaw > 0
      ? Math.round((data.keputusanSesuaiSaran / data.totalKeputusanSaw) * 100)
      : 0;
  const adjustedDecisions = Math.max(0, data.totalKeputusanSaw - data.keputusanSesuaiSaran);

  const totalChannelLogs =
    data.visitChannels.qr + data.visitChannels.direktori + data.visitChannels.tautan;
  const collabSuccessRate =
    data.collaborationStats.totalRecorded > 0
      ? Math.round(
          (data.collaborationStats.completed / data.collaborationStats.totalRecorded) * 100
        )
      : 0;
  const supplierSuccessRate =
    data.supplierOutcomes.evaluated > 0
      ? Math.round(
          (data.supplierOutcomes.sesuaiHarapan / data.supplierOutcomes.evaluated) * 100
        )
      : 0;

  function syncUrlParams(nextTujuan: string, nextPeriode: string) {
    const params = new URLSearchParams();
    if (nextTujuan.trim()) params.set("tujuan", nextTujuan.trim());
    if (nextPeriode.trim()) params.set("periode", nextPeriode.trim());
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  async function handleCopyShareUrl() {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (tujuan.trim()) params.set("tujuan", tujuan.trim());
    if (periode.trim()) params.set("periode", periode.trim());
    const qs = params.toString();
    const url = `${window.location.origin}${pathname}${qs ? `?${qs}` : ""}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      // ignore clipboard refusal
    }
  }

  function handleExportCsv() {
    const rows: Array<Array<string | number>> = [
      ["Ringkasan", "UMKM Aktif Terverifikasi", data.umkmAktif, "unit"],
      ["Ringkasan", "Kreator Lokal Aktif", data.kreatorAktif, "studio"],
      ["Ringkasan", "Produk Aktif di Etalase", data.totalProdukAktif, "item"],
      ["Ringkasan", "Total Kunjungan Etalase", data.totalKunjungan, "kunjungan"],
      ["Kanal", "Pemindaian QR Meja Kasir", data.visitChannels.qr, "log"],
      ["Kanal", "Direktori Etalase", data.visitChannels.direktori, "log"],
      ["Kanal", "Tautan WA & Medsos", data.visitChannels.tautan, "log"],
      ["SAW", "Total Keputusan SAW", data.totalKeputusanSaw, "keputusan"],
      ["SAW", "Selaras Peringkat #1", sawAlignmentRate, "persen"],
      ["Kolaborasi", "Proyek Selesai Tercatat", data.collaborationStats.completed, "proyek"],
      ["Kolaborasi", "Rata-rata Rating Kreator", data.collaborationStats.avgRating, "skala 5"],
      ["Supplier", "Keputusan Supplier Dievaluasi", data.supplierOutcomes.evaluated, "keputusan"],
      ["Supplier", "Rata-rata Rating Supplier", data.supplierOutcomes.avgRating, "skala 5"],
      ...data.perLokasi.map((l) => [
        "Kecamatan",
        `${l.nama} (${l.kota})`,
        l.umkmAktif,
        `${l.kreatorAktif} kreator / ${l.kunjungan} kunjungan`,
      ]),
    ];

    downloadCsvFile(
      `${data.docCode.toLowerCase()}.csv`,
      ["Kategori", "Indikator", "Nilai", "Keterangan"],
      rows
    );
  }

  return (
    <div className="space-y-6">
      {/* Interactive Report Controls (hidden when printing to PDF) */}
      <section
        aria-label="Pengaturan dan aksi cetak laporan eksekutif"
        className="no-print surface-card p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dampak"
            className="inline-flex items-center gap-1.5 min-h-[36px] body-5 text-[var(--color-ink-2)] no-underline hover:text-[var(--color-ink)]"
          >
            <ArrowLeft size={16} weight="regular" aria-hidden="true" />
            <span>Kembali ke Dashboard Dampak</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={handleCopyShareUrl}>
              {copiedLink ? (
                <Check size={16} weight="bold" aria-hidden="true" />
              ) : (
                <Copy size={16} weight="regular" aria-hidden="true" />
              )}
              <span>{copiedLink ? "Tautan Tersalin" : "Salin Tautan Laporan"}</span>
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={handleExportCsv}>
              <FileCsv size={16} weight="regular" aria-hidden="true" />
              <span>Unduh CSV</span>
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={() => window.print()}>
              <Printer size={16} weight="regular" aria-hidden="true" />
              <span>Cetak / Simpan PDF</span>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[var(--color-rule)]">
          <div className="space-y-1">
            <label htmlFor="laporan-tujuan" className="caption-4 block">
              Ditujukan kepada (ikut tersimpan di tautan bagikan)
            </label>
            <input
              id="laporan-tujuan"
              type="text"
              value={tujuan}
              onChange={(e) => {
                setTujuan(e.target.value);
                syncUrlParams(e.target.value, periode);
              }}
              className="input-field"
              placeholder="Contoh: Dinas Koperasi & UMKM Kota Semarang"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="laporan-periode" className="caption-4 block">
              Periode pelaporan
            </label>
            <input
              id="laporan-periode"
              type="text"
              value={periode}
              onChange={(e) => {
                setPeriode(e.target.value);
                syncUrlParams(tujuan, e.target.value);
              }}
              className="input-field"
              placeholder="Contoh: Triwulan IV 2026"
            />
          </div>
        </div>
      </section>

      {/* Printable A4 Executive Report Sheet */}
      <article className="surface-elevated p-6 sm:p-10 space-y-8">
        {/* Official Editorial Masthead */}
        <div className="border-b-2 border-[var(--color-ink)] pb-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2.5">
              <BrandMark size={30} />
              <span className="title-3 font-semibold text-[var(--color-ink)]">
                Pasar Lokal Pintar
              </span>
            </div>
            <h1 className="heading-3 text-[var(--color-ink)]">
              Laporan Dampak Eksekutif Ekosistem Ekonomi Lokal (SDG 8)
            </h1>
            <p className="body-6 text-[var(--color-ink-2)] max-w-[65ch]">
              Ringkasan agregat kinerja etalase digital UMKM terverifikasi, kolaborasi jasa
              kreatif lokal, dan transparansi pendukung keputusan metode Simple Additive Weighting
              (SAW).
            </p>
          </div>

          <dl className="shrink-0 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3.5 space-y-1.5 min-w-[230px]">
            <div>
              <dt className="caption-4">Nomor Dokumen</dt>
              <dd className="body-4 font-mono num text-[var(--color-ink)]">{data.docCode}</dd>
            </div>
            <div>
              <dt className="caption-4">Periode</dt>
              <dd className="body-5 text-[var(--color-ink)]">{periode || "Laporan Aktual"}</dd>
            </div>
            <div>
              <dt className="caption-4">Ditujukan Kepada</dt>
              <dd className="body-5 text-[var(--color-ink)]">{tujuan || "Pemangku Kepentingan"}</dd>
            </div>
            <div>
              <dt className="caption-4">Dicetak / Agregasi</dt>
              <dd className="caption-4 num text-[var(--color-ink-2)]">{data.diperbaruiLabel}</dd>
            </div>
          </dl>
        </div>

        {/* Section 1: Core KPI Grid */}
        <section aria-labelledby="lap-kpi-heading" className="space-y-3">
          <h2 id="lap-kpi-heading" className="title-2 text-[var(--color-ink)]">
            1. Ringkasan Capaian Utama Ekosistem
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-1">
              <p className="caption-4">UMKM Aktif Terverifikasi</p>
              <p className="heading-4 font-mono num text-[var(--color-ink)]">{data.umkmAktif}</p>
              <p className="caption-4">
                <span className="num">{data.totalProdukAktif}</span> produk publik ({data.umkmMenunggu}{" "}
                menunggu kurasi)
              </p>
            </div>

            <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-1">
              <p className="caption-4">Kreator Lokal Terverifikasi</p>
              <p className="heading-4 font-mono num text-[var(--color-ink)]">{data.kreatorAktif}</p>
              <p className="caption-4">
                Pemenuhan brief:{" "}
                <strong className="num text-[var(--color-accent)]">{fulfillmentRate}%</strong> (
                {data.permintaanTerpenuhi}/{data.permintaanTotal})
              </p>
            </div>

            <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-1">
              <p className="caption-4">Total Kunjungan Etalase</p>
              <p className="heading-4 font-mono num text-[var(--color-ink)]">
                {data.totalKunjungan.toLocaleString("id-ID")}
              </p>
              <p className="caption-4">Akses pasar langsung tanpa potongan biaya</p>
            </div>

            <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-1">
              <p className="caption-4">Keputusan SAW Tercatat</p>
              <p className="heading-4 font-mono num text-[var(--color-ink)]">
                {data.totalKeputusanSaw}
              </p>
              <p className="caption-4">
                <strong className="num text-[var(--color-accent)]">{sawAlignmentRate}%</strong>{" "}
                selaras #1 / <span className="num">{data.totalEstimasiStok}</span> estimasi stok
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: Visit Channels & Verified Collaboration Outcomes */}
        <section aria-labelledby="lap-kanal-heading" className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <QrCode size={18} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
              <h2 id="lap-kanal-heading" className="title-3 text-[var(--color-ink)]">
                2. Kanal Akuisisi Kunjungan Etalase
              </h2>
            </div>

            {totalChannelLogs === 0 ? (
              <p className="caption-2">
                Belum ada rincian log kanal kunjungan tercatat pada periode ini.
              </p>
            ) : (
              <div className="space-y-3">
                {CHANNEL_META.map((ch) => {
                  const val = data.visitChannels[ch.key];
                  const pct = Math.round((val / totalChannelLogs) * 100);
                  return (
                    <div key={ch.key} className="space-y-1">
                      <div className="flex items-center justify-between caption-4">
                        <span className="text-[var(--color-ink)]">{ch.label}</span>
                        <span className="font-mono num text-[var(--color-ink)]">
                          {val} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[var(--color-paper-2)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--color-accent)]"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                <p className="caption-4">
                  Total sampel terklasifikasi:{" "}
                  <strong className="num text-[var(--color-ink)]">{totalChannelLogs}</strong> sesi
                  kunjungan unik.
                </p>
              </div>
            )}
          </div>

          <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Handshake size={18} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
              <h2 className="title-3 text-[var(--color-ink)]">
                3. Realisasi Kolaborasi &amp; Pengadaan
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3.5 space-y-1">
                <p className="caption-4">Proyek Kreator Selesai</p>
                <p className="title-1 font-mono num text-[var(--color-ink)]">
                  {data.collaborationStats.completed}/{data.collaborationStats.totalRecorded}
                </p>
                <p className="caption-4">
                  Sukses <strong className="num">{collabSuccessRate}%</strong> / Rating{" "}
                  <strong className="num">
                    {data.collaborationStats.avgRating > 0
                      ? `${data.collaborationStats.avgRating.toFixed(1)}/5`
                      : "-"}
                  </strong>
                </p>
              </div>

              <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3.5 space-y-1">
                <p className="caption-4">Evaluasi Supplier</p>
                <p className="title-1 font-mono num text-[var(--color-ink)]">
                  {data.supplierOutcomes.sesuaiHarapan}/{data.supplierOutcomes.evaluated}
                </p>
                <p className="caption-4">
                  Sesuai harapan <strong className="num">{supplierSuccessRate}%</strong> / Rating{" "}
                  <strong className="num">
                    {data.supplierOutcomes.avgRating > 0
                      ? `${data.supplierOutcomes.avgRating.toFixed(1)}/5`
                      : "-"}
                  </strong>
                </p>
              </div>
            </div>

            <p className="caption-4">
              Catatan kualitas kerja nyata dari UMKM menjadi umpan balik langsung bagi pemeringkatan
              kreator dan kalibrasi bobot supplier.
            </p>
          </div>
        </section>

        {/* Section 3: Ecosystem SAW Priority Profile */}
        <section
          aria-labelledby="lap-saw-heading"
          className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Scales size={18} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
              <h2 id="lap-saw-heading" className="title-3 text-[var(--color-ink)]">
                4. Indeks Transparansi SAW &amp; Preferensi Bobot Ekosistem
              </h2>
            </div>
            <span className="caption-4 font-mono num text-[var(--color-ink)]">
              Selaras #1: {data.keputusanSesuaiSaran} / Penyesuaian Pemilik: {adjustedDecisions}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 space-y-2.5">
              <p className="body-4 text-[var(--color-ink)]">
                Rata-rata Bobot Seleksi Kreator ({data.sawWeightProfile.kreatorSamples} keputusan)
              </p>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { label: "Harga Jasa", val: data.sawWeightProfile.kreator.harga ?? 0 },
                  { label: "Rating", val: data.sawWeightProfile.kreator.rating ?? 0 },
                  { label: "Portofolio", val: data.sawWeightProfile.kreator.kesesuaian ?? 0 },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-[var(--radius-input)] bg-[var(--color-paper-2)] p-2.5"
                  >
                    <p className="caption-4">{item.label}</p>
                    <p className="title-3 font-mono num text-[var(--color-ink)]">{item.val}%</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 space-y-2.5">
              <p className="body-4 text-[var(--color-ink)]">
                Rata-rata Bobot Seleksi Supplier ({data.sawWeightProfile.supplierSamples} keputusan)
              </p>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { label: "Harga Satuan", val: data.sawWeightProfile.supplier.harga ?? 0 },
                  { label: "Kualitas", val: data.sawWeightProfile.supplier.kualitas ?? 0 },
                  { label: "Waktu Kirim", val: data.sawWeightProfile.supplier.waktu ?? 0 },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-[var(--radius-input)] bg-[var(--color-paper-2)] p-2.5"
                  >
                    <p className="caption-4">{item.label}</p>
                    <p className="title-3 font-mono num text-[var(--color-ink)]">{item.val}%</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Category & District Tables */}
        <section aria-labelledby="lap-sebaran-heading" className="space-y-4">
          <h2 id="lap-sebaran-heading" className="title-2 text-[var(--color-ink)]">
            5. Sebaran Ekosistem per Kategori Usaha &amp; Wilayah Kecamatan
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="overflow-x-auto rounded-[var(--radius-input)] border border-[var(--color-rule)]">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[var(--color-paper-2)] border-b border-[var(--color-rule)]">
                  <tr>
                    <th className="py-2 px-3 caption-4">Kategori UMKM</th>
                    <th className="py-2 px-3 caption-4 text-right">UMKM</th>
                    <th className="py-2 px-3 caption-4 text-right">Produk</th>
                    <th className="py-2 px-3 caption-4 text-right">Kunjungan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-rule)] body-6">
                  {data.perKategori.map((kat) => (
                    <tr key={kat.id}>
                      <td className="py-2.5 px-3 text-[var(--color-ink)]">{kat.nama}</td>
                      <td className="py-2.5 px-3 font-mono num text-right">{kat.umkmAktif}</td>
                      <td className="py-2.5 px-3 font-mono num text-right">{kat.produkAktif}</td>
                      <td className="py-2.5 px-3 font-mono num text-right">
                        {kat.kunjungan.toLocaleString("id-ID")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="overflow-x-auto rounded-[var(--radius-input)] border border-[var(--color-rule)]">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[var(--color-paper-2)] border-b border-[var(--color-rule)]">
                  <tr>
                    <th className="py-2 px-3 caption-4">Kecamatan</th>
                    <th className="py-2 px-3 caption-4 text-right">UMKM</th>
                    <th className="py-2 px-3 caption-4 text-right">Kreator</th>
                    <th className="py-2 px-3 caption-4 text-right">Kunjungan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-rule)] body-6">
                  {data.perLokasi.map((loc) => (
                    <tr key={loc.id}>
                      <td className="py-2.5 px-3 text-[var(--color-ink)]">
                        {loc.nama} <span className="caption-4">({loc.kota})</span>
                      </td>
                      <td className="py-2.5 px-3 font-mono num text-right">{loc.umkmAktif}</td>
                      <td className="py-2.5 px-3 font-mono num text-right">{loc.kreatorAktif}</td>
                      <td className="py-2.5 px-3 font-mono num text-right">
                        {loc.kunjungan.toLocaleString("id-ID")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Section 5: SDG 8 Alignment & Governance Footer */}
        <section
          aria-labelledby="lap-sdg-heading"
          className="border-t border-[var(--color-rule)] pt-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
            <h2 id="lap-sdg-heading" className="title-3 text-[var(--color-ink)]">
              6. Pemetaan Kontribusi SDG 8 &amp; Prinsip Tata Kelola
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3.5 space-y-1">
              <p className="body-4 text-[var(--color-ink)]">Target 8.2: Produktivitas Usaha</p>
              <p className="caption-2">
                Pemilihan pemasok dan estimasi stok harian berbasis data membantu UMKM menekan
                keterlambatan pasokan dan pemborosan bahan.
              </p>
            </div>
            <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3.5 space-y-1">
              <p className="body-4 text-[var(--color-ink)]">Target 8.3: Penguatan UMKM Lokal</p>
              <p className="caption-2">
                Etalase digital bebas komisi (BR-06) dan poster QR meja kasir memperluas akses pasar
                tanpa membebani margin pelaku usaha mikro.
              </p>
            </div>
            <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3.5 space-y-1">
              <p className="body-4 text-[var(--color-ink)]">Target 8.5: Kerja Layak Ekonomi Kreatif</p>
              <p className="caption-2">
                Bursa kreator berbasis SAW membuka peluang kolaborasi adil bagi fotografer dan
                desainer kemasan di tingkat kecamatan.
              </p>
            </div>
          </div>

          <p className="caption-4 pt-2 border-t border-[var(--color-rule)]">
            Metodologi: Seluruh angka pada dokumen ini dihitung langsung dari basis data aktual
            mitra berstatus TERVERIFIKASI. Keputusan bisnis akhir sepenuhnya berada di tangan
            pemilik UMKM tanpa intervensi komisi atau perantara pembayaran.
          </p>
        </section>
      </article>
    </div>
  );
}
