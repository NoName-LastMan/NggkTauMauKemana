"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  CaretDown,
  CaretUp,
  CheckCircle,
  ClockCounterClockwise,
  MagnifyingGlass,
  Package,
  Palette,
  Scales,
  WarningCircle,
  ArrowUpRight,
  FileCsv,
  Printer,
} from "@phosphor-icons/react";
import { EmptyState } from "@/components/ui/StateViews";
import { Button } from "@/components/ui/Button";
import { downloadCsvFile } from "@/lib/csv";
import { cn } from "@/lib/cn";

export interface DecisionSnapshotBreakdown {
  kriteria: string;
  nilaiAsli: number;
  normalisasi: number;
  kontribusi: number;
}

export interface DecisionSnapshotRow {
  nama: string;
  peringkat: number;
  skor: number;
  kontribusi?: DecisionSnapshotBreakdown[];
}

export interface DecisionHistoryItem {
  id: string;
  masalahId: string;
  judul: string;
  jenis: "KREATOR" | "SUPPLIER";
  referensiId: string | null;
  rekomendasiSistem: string;
  pilihanAkhir: string;
  berbedaDariSaran: boolean;
  alasan: string | null;
  waktuIso: string;
  bobotDipakai: Array<{ nama: string; persen: number }>;
  ringkasanMasukan: Array<{ label: string; value: string }>;
  peringkat: DecisionSnapshotRow[];
}

interface HistoryLedgerClientProps {
  items: DecisionHistoryItem[];
}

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

function formatDecisionTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  // Offset stabil Asia/Jakarta (UTC+7) agar SSR dan client selalu identik
  const wib = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const dd = String(wib.getUTCDate()).padStart(2, "0");
  const mm = BULAN_ID[wib.getUTCMonth()] ?? "Jan";
  const yyyy = wib.getUTCFullYear();
  const hh = String(wib.getUTCHours()).padStart(2, "0");
  const min = String(wib.getUTCMinutes()).padStart(2, "0");
  return `${dd} ${mm} ${yyyy}, ${hh}.${min} WIB`;
}

export function HistoryLedgerClient({ items }: HistoryLedgerClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlQuery = searchParams.get("q") ?? "";
  const urlJenis = searchParams.get("jenis") ?? "SEMUA";
  const urlBeda = searchParams.get("beda") ?? "semua";

  const [query, setQuery] = React.useState(urlQuery);
  const [expandedIds, setExpandedIds] = React.useState<Record<string, boolean>>({});

  function updateFilters(next: { q?: string; jenis?: string; beda?: string }) {
    const params = new URLSearchParams(searchParams.toString());
    const qVal = next.q !== undefined ? next.q : query;
    const jVal = next.jenis !== undefined ? next.jenis : urlJenis;
    const bVal = next.beda !== undefined ? next.beda : urlBeda;

    if (qVal.trim()) params.set("q", qVal.trim());
    else params.delete("q");

    if (jVal && jVal !== "SEMUA") params.set("jenis", jVal);
    else params.delete("jenis");

    if (bVal && bVal !== "semua") params.set("beda", bVal);
    else params.delete("beda");

    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function toggleExpand(id: string) {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const filteredItems = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => {
      if (urlJenis === "KREATOR" || urlJenis === "SUPPLIER") {
        if (item.jenis !== urlJenis) return false;
      }
      if (urlBeda === "ya" && !item.berbedaDariSaran) {
        return false;
      }
      if (!needle) return true;
      const haystack = [
        item.judul,
        item.rekomendasiSistem,
        item.pilihanAkhir,
        item.alasan ?? "",
        ...item.peringkat.map((p) => p.nama),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [items, query, urlJenis, urlBeda]);

  const totalSesuaiSaran = items.filter((item) => !item.berbedaDariSaran).length;
  const totalPenyesuaian = items.filter((item) => item.berbedaDariSaran).length;
  const hasActiveFilter = Boolean(query.trim()) || urlJenis !== "SEMUA" || urlBeda === "ya";

  function handleExportCsv() {
    const rows = filteredItems.map((item) => [
      formatDecisionTime(item.waktuIso),
      item.jenis,
      item.judul,
      item.rekomendasiSistem,
      item.pilihanAkhir,
      item.berbedaDariSaran ? "Penyesuaian Pemilik" : "Mengikuti #1 SAW",
      item.bobotDipakai.map((b) => `${b.nama} ${b.persen}%`).join("; "),
      item.alasan ?? "",
    ]);
    downloadCsvFile(
      "riwayat-keputusan-saw-pasar-lokal-pintar.csv",
      [
        "Waktu (WIB)",
        "Jenis",
        "Judul Keputusan",
        "Rekomendasi #1 SAW",
        "Pilihan Akhir UMKM",
        "Status Keselarasan",
        "Bobot Kriteria",
        "Alasan Pemilik",
      ],
      rows
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Ledger Strip */}
      <section aria-label="Ringkasan catatan keputusan" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-1">
          <p className="caption-1">Total Keputusan Tercatat</p>
          <p className="heading-4 num text-[var(--color-ink)]">{items.length}</p>
          <p className="caption-4">Semua snapshot tersimpan permanen</p>
        </div>
        <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-1">
          <p className="caption-1">Mengikuti Peringkat #1 SAW</p>
          <p className="heading-4 num text-[var(--color-accent)]">{totalSesuaiSaran}</p>
          <p className="caption-4">Selaras dengan skor prioritas teratas</p>
        </div>
        <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-1">
          <p className="caption-1">Dengan Alasan Penyesuaian</p>
          <p className="heading-4 num text-[var(--color-ink)]">{totalPenyesuaian}</p>
          <p className="caption-4">Pertimbangan lokal didokumentasikan</p>
        </div>
      </section>

      {/* Search & Filter Toolbar (FR-52) */}
      <section
        aria-label="Pencarian dan penyaring riwayat keputusan"
        className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 space-y-4"
      >
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
          <div className="relative flex-1 max-w-xl">
            <label htmlFor="cari-riwayat" className="visually-hidden">
              Cari riwayat keputusan berdasarkan judul, nama kandidat, atau alasan
            </label>
            <MagnifyingGlass
              size={18}
              weight="regular"
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)]"
            />
            <input
              id="cari-riwayat"
              type="search"
              value={query}
              onChange={(e) => {
                const val = e.target.value;
                setQuery(val);
                updateFilters({ q: val });
              }}
              placeholder="Cari judul keputusan, nama kreator/supplier, atau alasan..."
              className="input-field pl-10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "SEMUA", label: "Semua Jenis" },
                { key: "KREATOR", label: "Bursa Kreator" },
                { key: "SUPPLIER", label: "Supplier Bahan" },
              ] as const
            ).map((tab) => {
              const active = urlJenis === tab.key || (tab.key === "SEMUA" && !urlJenis);
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => updateFilters({ jenis: tab.key })}
                  aria-pressed={active}
                  className={cn(
                    "min-h-[40px] px-3.5 py-1.5 rounded-[var(--radius-pill)] border body-5 transition-colors cursor-pointer",
                    active
                      ? "bg-[var(--color-ink)] text-[var(--color-paper)] border-[var(--color-ink)]"
                      : "bg-[var(--color-paper)] text-[var(--color-ink-2)] border-[var(--color-rule)] hover:bg-[var(--color-paper-2)]"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => updateFilters({ beda: urlBeda === "ya" ? "semua" : "ya" })}
              aria-pressed={urlBeda === "ya"}
              className={cn(
                "min-h-[40px] px-3.5 py-1.5 rounded-[var(--radius-pill)] border body-5 transition-colors cursor-pointer inline-flex items-center gap-1.5",
                urlBeda === "ya"
                  ? "bg-[var(--color-amber-subtle)] text-[var(--color-ink)] border-[var(--color-amber)]"
                  : "bg-[var(--color-paper)] text-[var(--color-ink-2)] border-[var(--color-rule)] hover:bg-[var(--color-paper-2)]"
              )}
            >
              <Scales size={16} weight="regular" aria-hidden="true" />
              <span>Berbeda dari Saran SAW</span>
            </button>

            {hasActiveFilter ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  updateFilters({ q: "", jenis: "SEMUA", beda: "semua" });
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-[var(--radius-input)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)] body-5 underline cursor-pointer"
              >
                Reset Filter
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="caption-2">
            Menampilkan <span className="font-semibold num text-[var(--color-ink)]">{filteredItems.length}</span> dari{" "}
            <span className="font-semibold num text-[var(--color-ink)]">{items.length}</span> catatan keputusan.
          </p>
          {filteredItems.length > 0 && (
            <div className="no-print flex flex-wrap items-center gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={handleExportCsv}>
                <FileCsv size={16} weight="regular" aria-hidden="true" />
                <span>Unduh CSV</span>
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => window.print()}>
                <Printer size={16} weight="regular" aria-hidden="true" />
                <span>Cetak / PDF</span>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Ledger List */}
      {items.length === 0 ? (
        <EmptyState
          title="Belum ada riwayat keputusan tersimpan"
          description="Tetapkan pilihan pada Bursa Kreator atau Pemilihan Supplier agar sistem mencatat perbandingan skor dan alasan Anda di sini."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button href="/umkm/kreator/permintaan-baru" variant="primary" size="md">
                Cari Kreator via SAW
              </Button>
              <Button href="/umkm/supplier/rekomendasi" variant="secondary" size="md">
                Hitung Peringkat Supplier
              </Button>
            </div>
          }
        />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          title="Tidak ada keputusan yang cocok"
          description="Coba hapus kata kunci pencarian atau pilih filter Semua Jenis untuk melihat seluruh arsip keputusan."
          action={
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => {
                setQuery("");
                updateFilters({ q: "", jenis: "SEMUA", beda: "semua" });
              }}
            >
              Tampilkan Semua Riwayat
            </Button>
          }
        />
      ) : (
        <div className="relative pl-5 sm:pl-7 space-y-5 before:content-[''] before:absolute before:left-[9px] sm:before:left-[11px] before:top-3 before:bottom-3 before:w-[2px] before:bg-[var(--color-rule)]">
          {filteredItems.map((item) => {
            const isOpen = Boolean(expandedIds[item.id]);
            const detailId = `rincian-${item.id}`;
            const rerunHref =
              item.jenis === "SUPPLIER"
                ? "/umkm/supplier/rekomendasi"
                : item.referensiId
                ? `/umkm/kreator/rekomendasi/${item.referensiId}`
                : "/umkm/kreator/permintaan-baru";

            return (
              <article
                key={item.id}
                className="relative surface-elevated p-5 sm:p-6 space-y-4"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -left-[21px] sm:-left-[27px] top-6 h-3.5 w-3.5 rounded-full border-2 border-[var(--color-paper)]",
                    item.berbedaDariSaran ? "bg-[var(--color-amber)]" : "bg-[var(--color-accent)]"
                  )}
                />
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] caption-4 text-[var(--color-ink)]">
                        {item.jenis === "KREATOR" ? (
                          <Palette size={14} weight="regular" aria-hidden="true" />
                        ) : (
                          <Package size={14} weight="regular" aria-hidden="true" />
                        )}
                        <span>{item.jenis === "KREATOR" ? "Bursa Kreator" : "Supplier Bahan"}</span>
                      </span>

                      {item.berbedaDariSaran ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[var(--radius-pill)] border border-[var(--color-amber)] bg-[var(--color-amber-subtle)] caption-4 text-[var(--color-ink)]">
                          <WarningCircle size={14} weight="regular" aria-hidden="true" />
                          <span>Berbeda dari Rekomendasi Teratas</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[var(--radius-pill)] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] caption-4 text-[var(--color-accent)]">
                          <CheckCircle size={14} weight="fill" aria-hidden="true" />
                          <span>Mengikuti Saran #1 SAW</span>
                        </span>
                      )}
                    </div>

                    <h2 className="title-1 text-[var(--color-ink)]">{item.judul}</h2>
                  </div>

                  <div className="inline-flex items-center gap-1.5 caption-2 shrink-0">
                    <ClockCounterClockwise size={15} weight="regular" aria-hidden="true" />
                    <time dateTime={item.waktuIso} className="num">
                      {formatDecisionTime(item.waktuIso)}
                    </time>
                  </div>
                </div>

                {/* Comparison Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3.5 space-y-1">
                    <p className="caption-4">Rekomendasi Peringkat #1 SAW</p>
                    <p className="body-1 text-[var(--color-ink)]">{item.rekomendasiSistem}</p>
                  </div>
                  <div
                    className={cn(
                      "rounded-[var(--radius-input)] border p-3.5 space-y-1",
                      item.berbedaDariSaran
                        ? "border-[var(--color-amber)] bg-[var(--color-amber-subtle)]"
                        : "border-[var(--color-accent)] bg-[var(--color-accent-subtle)]"
                    )}
                  >
                    <p className="caption-4 text-[var(--color-ink-2)]">Pilihan Akhir UMKM</p>
                    <p className="body-1 text-[var(--color-ink)]">{item.pilihanAkhir}</p>
                  </div>
                </div>

                {/* Mandatory / Recorded Rationale (FR-51, BR-05) */}
                {item.alasan ? (
                  <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-4 py-3 space-y-1">
                    <p className="caption-4">Catatan Alasan Pemilik Usaha</p>
                    <p className="body-5 text-[var(--color-ink)]">{item.alasan}</p>
                  </div>
                ) : null}

                {/* Controls Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={detailId}
                    onClick={() => toggleExpand(item.id)}
                    className="min-h-[44px] px-3.5 py-2 rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] hover:bg-[var(--color-paper-2)] inline-flex items-center gap-2 body-5 text-[var(--color-ink)] cursor-pointer transition-colors"
                  >
                    {isOpen ? (
                      <CaretUp size={16} weight="bold" aria-hidden="true" />
                    ) : (
                      <CaretDown size={16} weight="bold" aria-hidden="true" />
                    )}
                    <span>{isOpen ? "Tutup Snapshot Perhitungan" : "Lihat Snapshot Bobot & Peringkat SAW"}</span>
                  </button>

                  <Link
                    href={rerunHref}
                    className="min-h-[44px] px-3 inline-flex items-center gap-1.5 body-5 text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] no-underline font-semibold"
                  >
                    <span>Buka Simulasi Terkait</span>
                    <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
                  </Link>
                </div>

                {/* Expandable Snapshot Details (NFR-05) */}
                {isOpen ? (
                  <div
                    id={detailId}
                    className="border-t border-[var(--color-rule)] pt-4 space-y-5"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {/* Bobot Dipakai */}
                      <div className="space-y-2">
                        <h3 className="body-4 text-[var(--color-ink)]">Bobot Kriteria Saat Keputusan Diambil</h3>
                        <div className="flex flex-wrap gap-2">
                          {item.bobotDipakai.map((b) => (
                            <div
                              key={b.nama}
                              className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-3 py-2 flex items-center gap-2"
                            >
                              <span className="body-6 text-[var(--color-ink-2)]">{b.nama}</span>
                              <span className="body-4 num text-[var(--color-ink)]">{b.persen}%</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Ringkasan Masukan */}
                      <div className="space-y-2">
                        <h3 className="body-4 text-[var(--color-ink)]">Ringkasan Penyaringan Kandidat</h3>
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {item.ringkasanMasukan.map((entry) => (
                            <div
                              key={entry.label}
                              className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-3 py-2"
                            >
                              <dt className="caption-4">{entry.label}</dt>
                              <dd className="body-5 text-[var(--color-ink)] break-words">{entry.value}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    </div>

                    {/* Peringkat Snapshot */}
                    {item.peringkat.length > 0 ? (
                      <div className="space-y-2">
                        <h3 className="body-4 text-[var(--color-ink)]">Snapshot Peringkat Skor SAW</h3>

                        {/* Desktop Table */}
                        <div className="hidden md:block overflow-x-auto rounded-[var(--radius-input)] border border-[var(--color-rule)]">
                          <table className="w-full text-left border-collapse">
                            <thead className="bg-[var(--color-paper-2)] border-b border-[var(--color-rule)]">
                              <tr>
                                <th className="py-2.5 px-3 caption-4">Peringkat</th>
                                <th className="py-2.5 px-3 caption-4">Nama Kandidat</th>
                                <th className="py-2.5 px-3 caption-4 text-right">Skor Akhir SAW</th>
                                <th className="py-2.5 px-3 caption-4">Status Pilihan</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--color-rule)]">
                              {item.peringkat.map((row) => {
                                const isChosen = row.nama === item.pilihanAkhir;
                                return (
                                  <tr key={`${item.id}-${row.nama}-${row.peringkat}`}>
                                    <td className="py-2.5 px-3 body-4 num">#{row.peringkat}</td>
                                    <td className="py-2.5 px-3 body-5 text-[var(--color-ink)]">{row.nama}</td>
                                    <td className="py-2.5 px-3 body-4 num text-right text-[var(--color-ink)]">
                                      {row.skor.toFixed(3)}
                                    </td>
                                    <td className="py-2.5 px-3">
                                      {isChosen ? (
                                        <span className="inline-flex items-center px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4">
                                          Dipilih UMKM
                                        </span>
                                      ) : row.peringkat === 1 ? (
                                        <span className="caption-4">Saran #1 SAW</span>
                                      ) : (
                                        <span className="caption-4">Kandidat</span>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>

                        {/* Mobile Restacked Cards (390px overflow prevention) */}
                        <div className="md:hidden space-y-2">
                          {item.peringkat.map((row) => {
                            const isChosen = row.nama === item.pilihanAkhir;
                            return (
                              <div
                                key={`${item.id}-m-${row.nama}-${row.peringkat}`}
                                className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3 flex items-center justify-between gap-3"
                              >
                                <div className="min-w-0">
                                  <p className="body-5 text-[var(--color-ink)] truncate">
                                    <span className="num font-semibold mr-1.5">#{row.peringkat}</span>
                                    {row.nama}
                                  </p>
                                  <p className="caption-4">
                                    {isChosen ? "Dipilih UMKM" : row.peringkat === 1 ? "Saran #1 SAW" : "Kandidat"}
                                  </p>
                                </div>
                                <span className="body-4 num text-[var(--color-ink)] shrink-0">
                                  {row.skor.toFixed(3)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
