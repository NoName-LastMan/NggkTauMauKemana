"use client";

import * as React from "react";
import Link from "next/link";
import {
  Storefront,
  Palette,
  Handshake,
  Eye,
  FileCsv,
  Printer,
  ChartBar,
  MapPin,
  Scales,
  ArrowUpRight,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export interface ImpactCategoryRow {
  id: string;
  nama: string;
  umkmAktif: number;
  kunjungan: number;
  produkAktif: number;
}

export interface ImpactLocationRow {
  id: string;
  nama: string;
  kota: string;
  umkmAktif: number;
  kreatorAktif: number;
  kunjungan: number;
}

export interface ImpactSummaryData {
  umkmAktif: number;
  umkmMenunggu: number;
  kreatorAktif: number;
  permintaanTotal: number;
  permintaanTerpenuhi: number;
  totalKunjungan: number;
  totalKeputusanSaw: number;
  keputusanSesuaiSaran: number;
  totalEstimasiStok: number;
  diperbaruiLabel: string;
  perKategori: ImpactCategoryRow[];
  perLokasi: ImpactLocationRow[];
}

function escapeCsvCell(value: string | number): string {
  const raw = String(value);
  if (raw.includes(",") || raw.includes('"') || raw.includes("\n")) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export function ImpactDashboardClient({ data }: { data: ImpactSummaryData }) {
  const [chartMetric, setChartMetric] = React.useState<"kunjungan" | "umkmAktif">("kunjungan");
  const maxCategoryValue = Math.max(
    1,
    ...data.perKategori.map((row) => (chartMetric === "kunjungan" ? row.kunjungan : row.umkmAktif))
  );

  const maxLocationTotal = Math.max(
    1,
    ...data.perLokasi.map((row) => row.umkmAktif + row.kreatorAktif)
  );

  const fulfillmentRate =
    data.permintaanTotal > 0
      ? Math.round((data.permintaanTerpenuhi / data.permintaanTotal) * 100)
      : 0;

  const sawAlignmentRate =
    data.totalKeputusanSaw > 0
      ? Math.round((data.keputusanSesuaiSaran / data.totalKeputusanSaw) * 100)
      : 0;

  function handleDownloadCsv() {
    const lines: string[] = [
      "Bagian,Nama,UMKM Aktif,Kreator Aktif,Produk Aktif,Kunjungan Etalase",
      [
        "Ringkasan Ekosistem",
        "Total Platform",
        data.umkmAktif,
        data.kreatorAktif,
        data.perKategori.reduce((acc, item) => acc + item.produkAktif, 0),
        data.totalKunjungan,
      ]
        .map(escapeCsvCell)
        .join(","),
      ...data.perKategori.map((k) =>
        ["Kategori UMKM", k.nama, k.umkmAktif, 0, k.produkAktif, k.kunjungan]
          .map(escapeCsvCell)
          .join(",")
      ),
      ...data.perLokasi.map((l) =>
        ["Area Kecamatan", `${l.nama} (${l.kota})`, l.umkmAktif, l.kreatorAktif, 0, l.kunjungan]
          .map(escapeCsvCell)
          .join(",")
      ),
    ];

    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "laporan-dampak-pasar-lokal-pintar.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function handlePrintPdf() {
    window.print();
  }

  return (
    <div className="space-y-8">
      {/* Export Actions & Timestamp Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4">
        <div className="space-y-0.5">
          <p className="body-4 text-[var(--color-ink)]">Data Aktual Teragregasi Langsung</p>
          <p className="caption-2">
            Terakhir diperbarui: <span className="num font-medium">{data.diperbaruiLabel}</span> (hanya
            menghitung mitra terverifikasi)
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <Button type="button" variant="secondary" size="sm" onClick={handleDownloadCsv}>
            <FileCsv size={18} weight="regular" aria-hidden="true" />
            <span>Unduh CSV</span>
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={handlePrintPdf}>
            <Printer size={18} weight="regular" aria-hidden="true" />
            <span>Cetak / PDF</span>
          </Button>
        </div>
      </div>

      {/* Primary KPI Grid (FR-53) */}
      <section aria-label="Metrik dampak utama ekosistem" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="caption-1">UMKM Aktif Terverifikasi</span>
            <Storefront size={20} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
          </div>
          <p className="heading-2 num text-[var(--color-ink)]">{data.umkmAktif}</p>
          <p className="caption-4">
            <span className="num">{data.umkmMenunggu}</span> pengajuan masih menunggu kurasi admin
          </p>
        </div>

        <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="caption-1">Kreator Lokal Aktif</span>
            <Palette size={20} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
          </div>
          <p className="heading-2 num text-[var(--color-ink)]">{data.kreatorAktif}</p>
          <p className="caption-4">Fotografer, desainer kemasan, & konten kreator</p>
        </div>

        <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="caption-1">Permintaan Jasa Terpenuhi</span>
            <Handshake size={20} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
          </div>
          <p className="heading-2 num text-[var(--color-ink)]">
            {data.permintaanTerpenuhi}
            <span className="text-[var(--text-lg)] text-[var(--color-muted)] font-normal">
              /{data.permintaanTotal}
            </span>
          </p>
          <p className="caption-4">
            Tingkat kecocokan terproses: <span className="num font-semibold">{fulfillmentRate}%</span>
          </p>
        </div>

        <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="caption-1">Total Kunjungan Etalase</span>
            <Eye size={20} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
          </div>
          <p className="heading-2 num text-[var(--color-ink)]">
            {data.totalKunjungan.toLocaleString("id-ID")}
          </p>
          <p className="caption-4">Kunjungan via direktori & pemindaian QR</p>
        </div>
      </section>

      {/* Secondary Decision Transparency Ribbon */}
      <section
        aria-label="Adopsi keputusan terstruktur"
        className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-5 grid grid-cols-1 md:grid-cols-3 gap-5"
      >
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 caption-4">
            <Scales size={15} weight="regular" aria-hidden="true" />
            <span>Keputusan SAW Tercatat</span>
          </div>
          <p className="title-1 num text-[var(--color-ink)]">{data.totalKeputusanSaw} keputusan</p>
          <p className="caption-2">Gabungan seleksi kreator jasa dan supplier bahan baku</p>
        </div>
        <div className="space-y-1">
          <p className="caption-4">Keselarasan Saran Teratas</p>
          <p className="title-1 num text-[var(--color-accent)]">{sawAlignmentRate}%</p>
          <p className="caption-2">
            Keputusan yang mengikuti peringkat #1 SAW (sisanya disertai alasan tertulis)
          </p>
        </div>
        <div className="space-y-1">
          <p className="caption-4">Simulasi Stok Harian Tersimpan</p>
          <p className="title-1 num text-[var(--color-ink)]">{data.totalEstimasiStok} perhitungan</p>
          <p className="caption-2">Membantu UMKM menekan risiko bahan terbuang maupun kehabisan</p>
        </div>
      </section>

      {/* Two Custom Inline Data Visualizations (hallmark data-viz.md) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Visualization 1: Category Impact Chart */}
        <section
          aria-labelledby="chart-kategori-heading"
          className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 caption-4">
                <ChartBar size={15} weight="regular" aria-hidden="true" />
                <span>Distribusi Kategori UMKM</span>
              </div>
              <h2 id="chart-kategori-heading" className="heading-6 text-[var(--color-ink)]">
                Sebaran Kunjungan & Usaha per Kategori
              </h2>
            </div>

            <div className="no-print flex items-center gap-1.5" role="group" aria-label="Pilih metrik grafik kategori">
              <button
                type="button"
                aria-pressed={chartMetric === "kunjungan"}
                onClick={() => setChartMetric("kunjungan")}
                className={cn(
                  "min-h-[36px] px-3 py-1 rounded-[var(--radius-pill)] border caption-4 cursor-pointer transition-colors",
                  chartMetric === "kunjungan"
                    ? "bg-[var(--color-ink)] text-[var(--color-paper)] border-[var(--color-ink)]"
                    : "bg-[var(--color-paper-2)] text-[var(--color-ink-2)] border-[var(--color-rule)]"
                )}
              >
                Kunjungan
              </button>
              <button
                type="button"
                aria-pressed={chartMetric === "umkmAktif"}
                onClick={() => setChartMetric("umkmAktif")}
                className={cn(
                  "min-h-[36px] px-3 py-1 rounded-[var(--radius-pill)] border caption-4 cursor-pointer transition-colors",
                  chartMetric === "umkmAktif"
                    ? "bg-[var(--color-ink)] text-[var(--color-paper)] border-[var(--color-ink)]"
                    : "bg-[var(--color-paper-2)] text-[var(--color-ink-2)] border-[var(--color-rule)]"
                )}
              >
                Jumlah UMKM
              </button>
            </div>
          </div>

          <figure className="space-y-3" aria-label="Grafik batang distribusi kategori UMKM">
            <svg
              role="img"
              aria-labelledby="svg-kat-title"
              viewBox={`0 0 560 ${Math.max(120, data.perKategori.length * 54)}`}
              className="w-full h-auto"
            >
              <title id="svg-kat-title">
                Distribusi {chartMetric === "kunjungan" ? "kunjungan etalase" : "jumlah UMKM aktif"} berdasarkan kategori usaha
              </title>
              {data.perKategori.map((row, idx) => {
                const value = chartMetric === "kunjungan" ? row.kunjungan : row.umkmAktif;
                const pct = Math.max(3, Math.round((value / maxCategoryValue) * 100));
                const barWidth = Math.round((pct / 100) * 320);
                const y = idx * 54 + 10;

                return (
                  <g key={row.id} transform={`translate(0, ${y})`}>
                    <text
                      x="0"
                      y="14"
                      fill="var(--color-ink)"
                      fontSize="13"
                      fontWeight="600"
                    >
                      {row.nama}
                    </text>
                    <text
                      x="560"
                      y="14"
                      textAnchor="end"
                      fill="var(--color-ink)"
                      fontSize="13"
                      fontWeight="600"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {chartMetric === "kunjungan"
                        ? `${row.kunjungan.toLocaleString("id-ID")} kunjung`
                        : `${row.umkmAktif} UMKM`}
                    </text>
                    <rect
                      x="0"
                      y="24"
                      width="480"
                      height="14"
                      rx="4"
                      fill="var(--color-paper-2)"
                      stroke="var(--color-rule)"
                      strokeWidth="1"
                    />
                    <rect
                      x="0"
                      y="24"
                      width={Math.min(480, Math.round((barWidth / 320) * 480))}
                      height="14"
                      rx="4"
                      fill="var(--color-accent)"
                    />
                    <text
                      x="492"
                      y="35"
                      fill="var(--color-muted)"
                      fontSize="12"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {row.produkAktif} prod
                    </text>
                  </g>
                );
              })}
            </svg>
            <figcaption className="caption-4">
              Sumber: agregasi etalase terverifikasi. Satuan kanan menunjukkan jumlah produk aktif tiap kategori.
            </figcaption>
          </figure>
        </section>

        {/* Visualization 2: Location Distribution Chart */}
        <section
          aria-labelledby="chart-lokasi-heading"
          className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 sm:p-6 space-y-5"
        >
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 caption-4">
              <MapPin size={15} weight="regular" aria-hidden="true" />
              <span>Jejaring Area Kecamatan</span>
            </div>
            <h2 id="chart-lokasi-heading" className="heading-6 text-[var(--color-ink)]">
              Sebaran UMKM & Kreator per Wilayah
            </h2>
          </div>

          <figure className="space-y-3" aria-label="Grafik proporsi UMKM dan Kreator per wilayah">
            <div className="flex flex-wrap items-center gap-4 caption-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[var(--color-accent)]" aria-hidden="true" />
                <span>UMKM Aktif</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[var(--color-ink)]" aria-hidden="true" />
                <span>Kreator Aktif</span>
              </span>
            </div>

            <div className="space-y-4">
              {data.perLokasi.map((loc) => {
                const umkmPct = Math.round((loc.umkmAktif / maxLocationTotal) * 100);
                const kreatorPct = Math.round((loc.kreatorAktif / maxLocationTotal) * 100);
                return (
                  <div key={loc.id} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="body-5 text-[var(--color-ink)]">
                        {loc.nama} <span className="caption-4">({loc.kota})</span>
                      </span>
                      <span className="caption-1 num">
                        {loc.umkmAktif} UMKM, {loc.kreatorAktif} Kreator
                      </span>
                    </div>
                    <div className="h-3.5 w-full rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] overflow-hidden flex">
                      {loc.umkmAktif > 0 ? (
                        <div
                          className="h-full bg-[var(--color-accent)]"
                          style={{ width: `${Math.max(6, umkmPct)}%` }}
                          title={`${loc.umkmAktif} UMKM aktif`}
                        />
                      ) : null}
                      {loc.kreatorAktif > 0 ? (
                        <div
                          className="h-full bg-[var(--color-ink)]"
                          style={{ width: `${Math.max(6, kreatorPct)}%` }}
                          title={`${loc.kreatorAktif} Kreator aktif`}
                        />
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>

            <figcaption className="caption-4">
              Menunjukkan kedekatan pasokan jasa kreatif dan pelaku usaha lokal di setiap kecamatan.
            </figcaption>
          </figure>
        </section>
      </div>

      {/* Structured Data Table */}
      <section
        aria-labelledby="tabel-wilayah-heading"
        className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 id="tabel-wilayah-heading" className="heading-6 text-[var(--color-ink)]">
              Rincian Angka Dampak per Wilayah
            </h2>
            <p className="caption-2">
              Tabel ringkas siap salin untuk laporan pendampingan dinas, komunitas, atau juri.
            </p>
          </div>
          <Link
            href="/etalase"
            className="no-print min-h-[40px] inline-flex items-center gap-1.5 body-5 text-[var(--color-accent)] no-underline font-semibold"
          >
            <span>Jelajahi Etalase Publik</span>
            <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
          </Link>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto rounded-[var(--radius-input)] border border-[var(--color-rule)]">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[var(--color-paper-2)] border-b border-[var(--color-rule)]">
              <tr>
                <th className="py-2.5 px-4 caption-4">Kecamatan</th>
                <th className="py-2.5 px-4 caption-4">Kota / Kabupaten</th>
                <th className="py-2.5 px-4 caption-4 text-right">UMKM Aktif</th>
                <th className="py-2.5 px-4 caption-4 text-right">Kreator Aktif</th>
                <th className="py-2.5 px-4 caption-4 text-right">Total Kunjungan Etalase</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-rule)]">
              {data.perLokasi.map((loc) => (
                <tr key={loc.id}>
                  <td className="py-3 px-4 body-5 text-[var(--color-ink)]">{loc.nama}</td>
                  <td className="py-3 px-4 body-6 text-[var(--color-ink-2)]">{loc.kota}</td>
                  <td className="py-3 px-4 body-4 num text-right">{loc.umkmAktif}</td>
                  <td className="py-3 px-4 body-4 num text-right">{loc.kreatorAktif}</td>
                  <td className="py-3 px-4 body-4 num text-right">
                    {loc.kunjungan.toLocaleString("id-ID")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards (390px overflow-free) */}
        <div className="md:hidden space-y-2.5">
          {data.perLokasi.map((loc) => (
            <div
              key={`m-${loc.id}`}
              className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3.5 space-y-2"
            >
              <div className="flex items-baseline justify-between gap-2">
                <p className="body-4 text-[var(--color-ink)]">{loc.nama}</p>
                <span className="caption-4">{loc.kota}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[var(--color-rule)]">
                <div>
                  <p className="caption-4">UMKM</p>
                  <p className="body-4 num">{loc.umkmAktif}</p>
                </div>
                <div>
                  <p className="caption-4">Kreator</p>
                  <p className="body-4 num">{loc.kreatorAktif}</p>
                </div>
                <div>
                  <p className="caption-4">Kunjungan</p>
                  <p className="body-4 num">{loc.kunjungan.toLocaleString("id-ID")}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

