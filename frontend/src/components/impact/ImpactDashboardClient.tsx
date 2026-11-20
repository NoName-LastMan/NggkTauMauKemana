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
import { LocalClusterMap } from "@/components/ui/LocalClusterMap";
import { BeforeAfterSlider } from "@/components/ui/BeforeAfterSlider";
import { downloadCsvFile } from "@/lib/csv";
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

export function ImpactDashboardClient({ data }: { data: ImpactSummaryData }) {
  const [chartMetric, setChartMetric] = React.useState<"kunjungan" | "umkmAktif">("kunjungan");
  const [hoveredCatId, setHoveredCatId] = React.useState<string | null>(null);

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

  const adjustedDecisions = Math.max(0, data.totalKeputusanSaw - data.keputusanSesuaiSaran);

  // Donut Ring SVG math (r = 44, circumference = 2 * pi * 44 ≈ 276.46)
  const donutRadius = 44;
  const donutCirc = 2 * Math.PI * donutRadius;
  const alignedStroke = (sawAlignmentRate / 100) * donutCirc;

  function handleDownloadCsv() {
    const rows: Array<Array<string | number>> = [
      [
        "Ringkasan Ekosistem",
        "Total Platform",
        data.umkmAktif,
        data.kreatorAktif,
        data.perKategori.reduce((acc, item) => acc + item.produkAktif, 0),
        data.totalKunjungan,
      ],
      ...data.perKategori.map((k) => [
        "Kategori UMKM",
        k.nama,
        k.umkmAktif,
        0,
        k.produkAktif,
        k.kunjungan,
      ]),
      ...data.perLokasi.map((l) => [
        "Area Kecamatan",
        `${l.nama} (${l.kota})`,
        l.umkmAktif,
        l.kreatorAktif,
        0,
        l.kunjungan,
      ]),
    ];

    downloadCsvFile(
      "laporan-dampak-pasar-lokal-pintar.csv",
      ["Bagian", "Nama", "UMKM Aktif", "Kreator Aktif", "Produk Aktif", "Kunjungan Etalase"],
      rows
    );
  }

  return (
    <div className="space-y-8">
      {/* Export Actions & Timestamp Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4">
        <div className="space-y-0.5">
          <p className="body-4 text-[var(--color-ink)]">Data Aktual Teragregasi Langsung</p>
          <p className="caption-2">
            Terakhir diperbarui: <span className="num font-medium">{data.diperbaruiLabel}</span>{" "}
            (hanya menghitung mitra terverifikasi)
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <Button type="button" variant="secondary" size="sm" onClick={handleDownloadCsv}>
            <FileCsv size={18} weight="regular" aria-hidden="true" />
            <span>Unduh CSV</span>
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={() => window.print()}>
            <Printer size={18} weight="regular" aria-hidden="true" />
            <span>Cetak / PDF</span>
          </Button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <section
        aria-label="Metrik dampak utama ekosistem"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="surface-elevated p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="caption-1">UMKM Aktif Terverifikasi</span>
            <Storefront size={20} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
          </div>
          <p className="heading-2 font-mono num text-[var(--color-ink)]">{data.umkmAktif}</p>
          <p className="caption-4">
            <span className="num">{data.umkmMenunggu}</span> pengajuan masih menunggu kurasi admin
          </p>
        </div>

        <div className="surface-elevated p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="caption-1">Kreator Lokal Aktif</span>
            <Palette size={20} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
          </div>
          <p className="heading-2 font-mono num text-[var(--color-ink)]">{data.kreatorAktif}</p>
          <p className="caption-4">Fotografer, desainer kemasan, &amp; konten kreator</p>
        </div>

        <div className="surface-elevated p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="caption-1">Permintaan Jasa Terpenuhi</span>
            <Handshake size={20} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
          </div>
          <p className="heading-2 font-mono num text-[var(--color-ink)]">
            {data.permintaanTerpenuhi}
            <span className="text-[var(--text-lg)] text-[var(--color-muted)] font-normal">
              /{data.permintaanTotal}
            </span>
          </p>
          <p className="caption-4">
            Tingkat kecocokan terproses:{" "}
            <span className="num font-semibold text-[var(--color-accent)]">{fulfillmentRate}%</span>
          </p>
        </div>

        <div className="surface-elevated p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="caption-1">Total Kunjungan Etalase</span>
            <Eye size={20} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
          </div>
          <p className="heading-2 font-mono num text-[var(--color-ink)]">
            {data.totalKunjungan.toLocaleString("id-ID")}
          </p>
          <p className="caption-4">Kunjungan via direktori &amp; pemindaian QR</p>
        </div>
      </section>

      {/* SAW Decision Transparency Donut Ring + Adoption Summary */}
      <section
        aria-label="Adopsi keputusan terstruktur SAW"
        className="surface-elevated p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
      >
        <div className="md:col-span-4 flex items-center gap-5">
          <svg
            width="112"
            height="112"
            viewBox="0 0 112 112"
            role="img"
            aria-label={`Proporsi keselarasan keputusan SAW: ${sawAlignmentRate}% mengikuti peringkat #1`}
            className="shrink-0"
          >
            <circle
              cx="56"
              cy="56"
              r={donutRadius}
              fill="none"
              stroke="var(--color-paper-3)"
              strokeWidth="12"
            />
            <circle
              cx="56"
              cy="56"
              r={donutRadius}
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={`${alignedStroke} ${donutCirc}`}
              transform="rotate(-90 56 56)"
            />
            <text
              x="56"
              y="54"
              textAnchor="middle"
              fill="var(--color-ink)"
              fontSize="20"
              fontWeight="600"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {sawAlignmentRate}%
            </text>
            <text x="56" y="70" textAnchor="middle" fill="var(--color-muted)" fontSize="9.5">
              Selaras #1
            </text>
          </svg>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 caption-4 text-[var(--color-accent)]">
              <Scales size={15} weight="regular" aria-hidden="true" />
              <span>Transparansi SAW</span>
            </div>
            <p className="title-2 text-[var(--color-ink)]">Keselarasan Rekomendasi</p>
            <p className="caption-4">
              <strong className="num text-[var(--color-ink)]">{data.keputusanSesuaiSaran}</strong>{" "}
              mengikuti #1 / <strong className="num text-[var(--color-ink)]">{adjustedDecisions}</strong>{" "}
              penyesuaian pemilik
            </p>
          </div>
        </div>

        <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 md:border-l md:border-[var(--color-rule)] md:pl-6">
          <div className="rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-1">
            <p className="caption-4">Total Keputusan SAW Tercatat</p>
            <p className="heading-4 font-mono num text-[var(--color-ink)]">
              {data.totalKeputusanSaw} <span className="caption-2">keputusan</span>
            </p>
            <p className="caption-4">Gabungan seleksi kreator jasa &amp; supplier bahan baku</p>
          </div>
          <div className="rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-1">
            <p className="caption-4">Simulasi Stok Harian Tersimpan</p>
            <p className="heading-4 font-mono num text-[var(--color-ink)]">
              {data.totalEstimasiStok} <span className="caption-2">perhitungan</span>
            </p>
            <p className="caption-4">Membantu UMKM menekan risiko kehabisan maupun bahan terbuang</p>
          </div>
        </div>
      </section>

      {/* Two Custom Inline Data Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Visualization 1: Interactive Category Impact Bar Chart */}
        <section
          aria-labelledby="chart-kategori-heading"
          className="surface-card p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 caption-4">
                <ChartBar size={15} weight="regular" aria-hidden="true" />
                <span>Distribusi Kategori UMKM</span>
              </div>
              <h2 id="chart-kategori-heading" className="heading-6 text-[var(--color-ink)]">
                Sebaran Kunjungan &amp; Usaha per Kategori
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
              viewBox={`0 0 560 ${Math.max(120, data.perKategori.length * 56)}`}
              className="w-full h-auto"
            >
              <title id="svg-kat-title">
                Distribusi {chartMetric === "kunjungan" ? "kunjungan etalase" : "jumlah UMKM aktif"}{" "}
                berdasarkan kategori usaha
              </title>
              {/* Subtle vertical guide gridlines */}
              {[0.25, 0.5, 0.75, 1].map((step) => (
                <line
                  key={step}
                  x1={step * 476}
                  y1={4}
                  x2={step * 476}
                  y2={Math.max(112, data.perKategori.length * 56 - 6)}
                  stroke="var(--color-rule)"
                  strokeDasharray="3 4"
                  strokeWidth="1"
                  opacity="0.65"
                />
              ))}
              {data.perKategori.map((row, idx) => {
                const value = chartMetric === "kunjungan" ? row.kunjungan : row.umkmAktif;
                const pct = Math.max(3, Math.round((value / maxCategoryValue) * 100));
                const barWidth = Math.min(476, Math.round((pct / 100) * 476));
                const y = idx * 56 + 10;
                const isHovered = hoveredCatId === row.id;

                return (
                  <g
                    key={row.id}
                    transform={`translate(0, ${y})`}
                    onMouseEnter={() => setHoveredCatId(row.id)}
                    onMouseLeave={() => setHoveredCatId(null)}
                    style={{ cursor: "default" }}
                  >
                    <text x="0" y="14" fill="var(--color-ink)" fontSize="13" fontWeight="600">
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
                      width="476"
                      height="14"
                      rx="4"
                      fill="var(--color-paper-2)"
                      stroke="var(--color-rule)"
                      strokeWidth="1"
                    />
                    <rect
                      x="0"
                      y="24"
                      width={barWidth}
                      height="14"
                      rx="4"
                      fill={isHovered ? "var(--color-ink)" : "var(--color-accent)"}
                    />
                    <text
                      x="488"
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
              Sumber: agregasi etalase terverifikasi. Satuan kanan menunjukkan jumlah produk aktif
              tiap kategori.
            </figcaption>
          </figure>
        </section>

        {/* Visualization 2: Location Distribution Chart */}
        <section
          aria-labelledby="chart-lokasi-heading"
          className="surface-card p-5 sm:p-6 space-y-5"
        >
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 caption-4">
              <MapPin size={15} weight="regular" aria-hidden="true" />
              <span>Jejaring Area Kecamatan</span>
            </div>
            <h2 id="chart-lokasi-heading" className="heading-6 text-[var(--color-ink)]">
              Sebaran UMKM &amp; Kreator per Wilayah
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

      {/* Interactive District Cluster Map */}
      <LocalClusterMap
        clusters={data.perLokasi.map((l) => ({
          id: l.id,
          nama: l.nama,
          kota: l.kota,
          umkmCount: l.umkmAktif,
          kreatorCount: l.kreatorAktif,
          kunjungan: l.kunjungan,
        }))}
        hrefBase="/etalase"
        title="Peta Klaster UMKM & Kreator per Kecamatan"
        subtitle="Klik wilayah untuk langsung menelusuri etalase UMKM terverifikasi di kecamatan terkait."
      />

      {/* Visual Transformation Showcase (UMKM x Local Creator Collaboration) */}
      <section aria-labelledby="transformasi-heading" className="space-y-4">
        <div className="space-y-1 max-w-[65ch]">
          <h2 id="transformasi-heading" className="heading-5 text-[var(--color-ink)]">
            Ilustrasi Dampak Kolaborasi Visual UMKM × Kreator Lokal
          </h2>
          <p className="body-6 text-[var(--color-ink-2)]">
            Geser tuas atau gunakan tombol panah keyboard untuk melihat perbedaan presentasi produk
            awal dibanding arahan foto studio dan desain kemasan kreator lokal.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <BeforeAfterSlider
            beforeSrc="/images/umkm-kuliner-sambal.jpg"
            beforeAlt="Foto dokumentasi awal toples olahan kuliner sebelum penataan kemasan"
            beforeLabel="Dokumentasi Awal"
            afterSrc="/images/creator-packaging-design.jpg"
            afterAlt="Konsep kemasan kraft, label rapi, dan pita tenun rancangan desainer lokal"
            afterLabel="Arahan Desain Kemasan"
            title="Peningkatan Identitas Kemasan Olahan Kuliner"
            caption="Pilar 02: Desain label dan pouch siap pajang membantu UMKM tampil meyakinkan di etalase digital."
          />
          <BeforeAfterSlider
            beforeSrc="/images/umkm-kriya-fashion.jpg"
            beforeAlt="Tampilan produk kriya dan kulit sebelum pemotretan studio terarah"
            beforeLabel="Foto Mandiri"
            afterSrc="/images/creator-studio-session.jpg"
            afterAlt="Hasil penataan pencahayaan alami dan komposisi katalog oleh fotografer lokal"
            afterLabel="Sesi Foto Studio Lokal"
            title="Penataan Foto Katalog Kriya & Wastra"
            caption="Pilar 01 & 02: Foto katalog yang tajam mempermudah calon pembeli mengenali kualitas bahan secara langsung."
          />
        </div>
      </section>

      {/* Structured Data Table */}
      <section aria-labelledby="tabel-wilayah-heading" className="surface-card p-5 sm:p-6 space-y-4">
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
