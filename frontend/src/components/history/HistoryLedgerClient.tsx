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
  Heartbeat,
  SlidersHorizontal,
  Star,
  NotePencil,
} from "@phosphor-icons/react";
import { EmptyState } from "@/components/ui/StateViews";
import { Button } from "@/components/ui/Button";
import { DialogModal } from "@/components/ui/DialogModal";
import { Field } from "@/components/ui/Field";
import { clientApiFetch } from "@/lib/client-api";
import { downloadCsvFile } from "@/lib/csv";
import {
  analyzeDecisionHealth,
  buildCalibrationQuery,
  type DecisionOutcome,
  type OutcomeStatus,
} from "@/lib/saw/health";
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
  outcome?: DecisionOutcome | null;
}

const OUTCOME_LABELS: Record<OutcomeStatus, string> = {
  SESUAI_HARAPAN: "Sesuai Harapan",
  TERLAMBAT: "Pengiriman Terlambat",
  KUALITAS_KURANG: "Kualitas Kurang",
  BATAL: "Dibatalkan",
};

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

  // Supplier post-decision outcome evaluation modal state
  const [evalItem, setEvalItem] = React.useState<DecisionHistoryItem | null>(null);
  const [evalStatus, setEvalStatus] = React.useState<OutcomeStatus>("SESUAI_HARAPAN");
  const [evalRating, setEvalRating] = React.useState<number>(5);
  const [evalNote, setEvalNote] = React.useState("");
  const [evalSaving, setEvalSaving] = React.useState(false);
  const [evalError, setEvalError] = React.useState<string | null>(null);

  const health = React.useMemo(
    () =>
      analyzeDecisionHealth(
        items.map((it) => ({
          id: it.id,
          jenis: it.jenis,
          berbedaDariSaran: it.berbedaDariSaran,
          alasan: it.alasan,
          bobotDipakai: it.bobotDipakai,
          outcome: it.outcome,
        }))
      ),
    [items]
  );

  const latestKreatorRefId = React.useMemo(
    () => items.find((it) => it.jenis === "KREATOR" && it.referensiId)?.referensiId ?? null,
    [items]
  );

  const supplierCalibrationHref = `/umkm/supplier/rekomendasi?${buildCalibrationQuery(
    health.profiles.supplier.calibratedWeights
  )}`;
  const kreatorCalibrationHref = latestKreatorRefId
    ? `/umkm/kreator/rekomendasi/${latestKreatorRefId}?${buildCalibrationQuery(
        health.profiles.kreator.calibratedWeights
      )}`
    : "/umkm/kreator/permintaan-baru";

  function openEvaluateModal(item: DecisionHistoryItem) {
    setEvalError(null);
    setEvalItem(item);
    setEvalStatus(item.outcome?.status ?? "SESUAI_HARAPAN");
    setEvalRating(item.outcome?.rating && item.outcome.rating >= 1 ? item.outcome.rating : 5);
    setEvalNote(item.outcome?.catatan ?? "");
  }

  async function handleSaveEvaluation(e: React.FormEvent) {
    e.preventDefault();
    if (!evalItem) return;
    setEvalError(null);
    setEvalSaving(true);
    try {
      await clientApiFetch(
        `/api/umkm/riwayat/${encodeURIComponent(evalItem.id)}/evaluasi`,
        {
          method: "PATCH",
          body: JSON.stringify({
            statusHasil: evalStatus,
            ratingHasil: evalRating,
            catatanEvaluasi: evalNote.trim(),
          }),
        },
        "Gagal menyimpan evaluasi pasca-keputusan."
      );
      setEvalItem(null);
      router.refresh();
    } catch (err) {
      setEvalError(
        err instanceof Error ? err.message : "Gagal menyimpan evaluasi pasca-keputusan."
      );
    } finally {
      setEvalSaving(false);
    }
  }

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
      item.outcome ? OUTCOME_LABELS[item.outcome.status] : "Belum dievaluasi",
      item.outcome && item.outcome.rating > 0 ? `${item.outcome.rating}/5` : "-",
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
        "Hasil Nyata",
        "Rating Hasil",
      ],
      rows
    );
  }

  const healthRadius = 38;
  const healthCirc = 2 * Math.PI * healthRadius;
  const healthStroke = (health.overallScore / 100) * healthCirc;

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

      {/* Audit Pola Bobot SAW (Decision Health) */}
      {items.length > 0 && (
        <section
          aria-labelledby="decision-health-heading"
          className="surface-elevated p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[var(--color-rule)] pb-4">
            <div className="flex items-center gap-4">
              <svg
                width="92"
                height="92"
                viewBox="0 0 92 92"
                role="img"
                aria-label={`Skor kesehatan keputusan SAW ${health.overallScore} dari 100`}
                className="shrink-0"
              >
                <circle
                  cx="46"
                  cy="46"
                  r={healthRadius}
                  fill="none"
                  stroke="var(--color-paper-3)"
                  strokeWidth="10"
                />
                <circle
                  cx="46"
                  cy="46"
                  r={healthRadius}
                  fill="none"
                  stroke={
                    health.status === "SEHAT"
                      ? "var(--color-accent)"
                      : health.status === "PERLU_KALIBRASI"
                        ? "var(--color-amber)"
                        : "var(--color-error)"
                  }
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${healthStroke} ${healthCirc}`}
                  transform="rotate(-90 46 46)"
                />
                <text
                  x="46"
                  y="45"
                  textAnchor="middle"
                  fill="var(--color-ink)"
                  fontSize="19"
                  fontWeight="600"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {health.overallScore}
                </text>
                <text x="46" y="60" textAnchor="middle" fill="var(--color-muted)" fontSize="9.5">
                  / 100
                </text>
              </svg>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 caption-4 text-[var(--color-accent)]">
                    <Heartbeat size={15} weight="regular" aria-hidden="true" />
                    <span>Audit Pola Bobot SAW</span>
                  </span>
                  <span
                    className={cn(
                      "px-2.5 py-0.5 rounded-[var(--radius-pill)] border caption-4",
                      health.status === "SEHAT" &&
                        "border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)]",
                      health.status === "PERLU_KALIBRASI" &&
                        "border-[var(--color-amber)] bg-[var(--color-amber-subtle)] text-[var(--color-ink)]",
                      health.status === "BERISIKO" &&
                        "border-[var(--color-error)] bg-[var(--color-error-subtle)] text-[var(--color-error)]"
                    )}
                  >
                    {health.status === "SEHAT"
                      ? "Sehat & Seimbang"
                      : health.status === "PERLU_KALIBRASI"
                        ? "Perlu Kalibrasi Bobot"
                        : "Bias Bobot Terdeteksi"}
                  </span>
                </div>
                <h2 id="decision-health-heading" className="title-1 text-[var(--color-ink)]">
                  Kesehatan Keputusan Usaha (Decision Health)
                </h2>
                <p className="caption-2">
                  Menganalisis konsistensi pembobotan, kelengkapan alasan, dan korelasi hasil nyata
                  ({health.evaluatedCount}/{health.totalDecisions} keputusan telah dievaluasi).
                </p>
              </div>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
              {health.profiles.supplier.count > 0 && (
                <Button href={supplierCalibrationHref} variant="primary" size="sm">
                  <SlidersHorizontal size={15} weight="regular" aria-hidden="true" />
                  <span>Terapkan Bobot Kalibrasi Supplier</span>
                </Button>
              )}
              {health.profiles.kreator.count > 0 && (
                <Button href={kreatorCalibrationHref} variant="secondary" size="sm">
                  <SlidersHorizontal size={15} weight="regular" aria-hidden="true" />
                  <span>Kalibrasi Bobot Kreator</span>
                </Button>
              )}
            </div>
          </div>

          {/* 3 Transparent Sub-Scores + Outcome Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3.5 space-y-1">
              <p className="caption-4">Keseimbangan Bobot</p>
              <p className="title-1 font-mono num text-[var(--color-ink)]">
                {health.subScores.keseimbanganBobot}/100
              </p>
              <p className="caption-4">Penalti bila 1 kriteria terlalu dominan</p>
            </div>
            <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3.5 space-y-1">
              <p className="caption-4">Disiplin Dokumentasi</p>
              <p className="title-1 font-mono num text-[var(--color-ink)]">
                {health.subScores.disiplinAudit}/100
              </p>
              <p className="caption-4">Kelengkapan alasan &amp; catatan hasil</p>
            </div>
            <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3.5 space-y-1">
              <p className="caption-4">Efektivitas Hasil Nyata</p>
              <p className="title-1 font-mono num text-[var(--color-ink)]">
                {health.subScores.efektivitasHasil !== null
                  ? `${health.subScores.efektivitasHasil}/100`
                  : "Belum dinilai"}
              </p>
              <p className="caption-4">Dari rating kreator &amp; evaluasi supplier</p>
            </div>
            <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3.5 space-y-1">
              <p className="caption-4">Outcome #1 SAW vs Penyesuaian</p>
              <p className="body-4 font-mono num text-[var(--color-ink)]">
                #1: {health.outcomeComparison.followedTop.avgRating > 0 ? `${health.outcomeComparison.followedTop.avgRating}/5` : "-"}{" "}
                / Ubah:{" "}
                {health.outcomeComparison.ownerAdjusted.avgRating > 0
                  ? `${health.outcomeComparison.ownerAdjusted.avgRating}/5`
                  : "-"}
              </p>
              <p className="caption-4">
                Sesuai harapan: {health.outcomeComparison.followedTop.successCount}/
                {health.outcomeComparison.followedTop.count} vs{" "}
                {health.outcomeComparison.ownerAdjusted.successCount}/
                {health.outcomeComparison.ownerAdjusted.count}
              </p>
            </div>
          </div>

          {/* Weight Tendency Profiles */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {health.profiles.supplier.count > 0 && (
              <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="body-4 text-[var(--color-ink)]">
                    Rata-rata Bobot Supplier ({health.profiles.supplier.count} keputusan)
                  </p>
                  <span className="caption-4 font-mono num">
                    Saran: {health.profiles.supplier.calibratedWeights.harga}/
                    {health.profiles.supplier.calibratedWeights.kualitas}/
                    {health.profiles.supplier.calibratedWeights.waktu}%
                  </span>
                </div>
                <div className="space-y-2">
                  {health.profiles.supplier.averages.map((c) => (
                    <div key={c.id} className="space-y-1">
                      <div className="flex justify-between caption-4">
                        <span className="text-[var(--color-ink)]">{c.label}</span>
                        <span className="font-mono num text-[var(--color-ink)]">
                          {c.avgPercent}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[var(--color-paper-2)] overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            c.avgPercent >= 52 || (c.avgPercent > 0 && c.avgPercent <= 18)
                              ? "bg-[var(--color-amber)]"
                              : "bg-[var(--color-accent)]"
                          )}
                          style={{ width: `${Math.min(100, Math.max(4, c.avgPercent))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {health.profiles.kreator.count > 0 && (
              <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="body-4 text-[var(--color-ink)]">
                    Rata-rata Bobot Kreator ({health.profiles.kreator.count} keputusan)
                  </p>
                  <span className="caption-4 font-mono num">
                    Saran: {health.profiles.kreator.calibratedWeights.harga}/
                    {health.profiles.kreator.calibratedWeights.rating}/
                    {health.profiles.kreator.calibratedWeights.kesesuaian}%
                  </span>
                </div>
                <div className="space-y-2">
                  {health.profiles.kreator.averages.map((c) => (
                    <div key={c.id} className="space-y-1">
                      <div className="flex justify-between caption-4">
                        <span className="text-[var(--color-ink)]">{c.label}</span>
                        <span className="font-mono num text-[var(--color-ink)]">
                          {c.avgPercent}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[var(--color-paper-2)] overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            c.avgPercent >= 52 || (c.avgPercent > 0 && c.avgPercent <= 18)
                              ? "bg-[var(--color-amber)]"
                              : "bg-[var(--color-accent)]"
                          )}
                          style={{ width: `${Math.min(100, Math.max(4, c.avgPercent))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Automatic Bias & Risk Findings */}
          {health.findings.length > 0 && (
            <ul className="space-y-2">
              {health.findings.map((finding) => (
                <li
                  key={finding.id}
                  className={cn(
                    "rounded-[var(--radius-input)] border p-3.5 flex items-start gap-2.5",
                    finding.severity === "warning"
                      ? "border-[var(--color-amber)] bg-[var(--color-amber-subtle)]"
                      : "border-[var(--color-rule)] bg-[var(--color-paper-2)]"
                  )}
                >
                  <WarningCircle
                    size={18}
                    weight="regular"
                    aria-hidden="true"
                    className={
                      finding.severity === "warning"
                        ? "text-[var(--color-amber)] shrink-0 mt-0.5"
                        : "text-[var(--color-muted)] shrink-0 mt-0.5"
                    }
                  />
                  <div className="space-y-0.5">
                    <p className="body-4 text-[var(--color-ink)]">{finding.title}</p>
                    <p className="caption-2">{finding.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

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

                      {item.outcome && (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[var(--radius-pill)] border caption-4",
                            item.outcome.status === "SESUAI_HARAPAN"
                              ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)]"
                              : "border-[var(--color-amber)] bg-[var(--color-amber-subtle)] text-[var(--color-ink)]"
                          )}
                        >
                          <Star size={13} weight="fill" aria-hidden="true" />
                          <span className="num">
                            {OUTCOME_LABELS[item.outcome.status]}
                            {item.outcome.rating > 0 ? ` (${item.outcome.rating}/5)` : ""}
                          </span>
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

                {item.outcome?.catatan ? (
                  <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] px-4 py-3 space-y-1">
                    <p className="caption-4">
                      Catatan Evaluasi Hasil ({OUTCOME_LABELS[item.outcome.status]})
                    </p>
                    <p className="body-6 text-[var(--color-ink-2)]">{item.outcome.catatan}</p>
                  </div>
                ) : null}

                {/* Controls Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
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

                    {item.jenis === "SUPPLIER" && (
                      <button
                        type="button"
                        onClick={() => openEvaluateModal(item)}
                        className="no-print min-h-[44px] px-3.5 py-2 rounded-[var(--radius-input)] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] hover:bg-[var(--color-paper-2)] inline-flex items-center gap-1.5 body-5 text-[var(--color-accent)] cursor-pointer transition-colors"
                      >
                        <NotePencil size={16} weight="regular" aria-hidden="true" />
                        <span>{item.outcome ? "Ubah Evaluasi Hasil" : "Catat Evaluasi Hasil"}</span>
                      </button>
                    )}
                  </div>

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

      {/* Post-Decision Supplier Outcome Evaluation Modal */}
      <DialogModal
        open={Boolean(evalItem)}
        onClose={() => setEvalItem(null)}
        title="Evaluasi Hasil Pengadaan Supplier"
        description={
          evalItem
            ? `Catat kenyataan pengiriman dari ${evalItem.pilihanAkhir} agar audit Decision Health dapat mengkalibrasi bobot SAW berikutnya.`
            : undefined
        }
      >
        <form onSubmit={handleSaveEvaluation} className="space-y-4">
          {evalError && (
            <p role="alert" className="body-6 text-[var(--color-error)]">
              {evalError}
            </p>
          )}

          <Field id="eval-status" label="Realisasi hasil pengiriman" required>
            {(props) => (
              <select
                {...props}
                value={evalStatus}
                onChange={(e) => setEvalStatus(e.target.value as OutcomeStatus)}
                className="input-field"
              >
                <option value="SESUAI_HARAPAN">Sesuai Harapan (tepat waktu &amp; mutu baik)</option>
                <option value="TERLAMBAT">Pengiriman Terlambat dari estimasi</option>
                <option value="KUALITAS_KURANG">Kualitas bahan kurang sesuai standar</option>
                <option value="BATAL">Pesanan dibatalkan / gagal kirim</option>
              </select>
            )}
          </Field>

          <fieldset className="space-y-2">
            <legend className="body-5 text-[var(--color-ink)]">Rating kepuasan (1 sampai 5)</legend>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((score) => (
                <button
                  key={score}
                  type="button"
                  aria-pressed={evalRating === score}
                  onClick={() => setEvalRating(score)}
                  className={cn(
                    "min-h-[40px] min-w-[48px] px-3 rounded-[var(--radius-input)] border font-mono num cursor-pointer transition-colors inline-flex items-center justify-center gap-1",
                    evalRating === score
                      ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                      : "border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink)]"
                  )}
                >
                  <Star size={14} weight="fill" aria-hidden="true" />
                  <span>{score}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <Field id="eval-note" label="Catatan singkat realisasi">
            {(props) => (
              <textarea
                {...props}
                rows={2}
                value={evalNote}
                onChange={(e) => setEvalNote(e.target.value)}
                placeholder="Contoh: Barang rapi tetapi pengiriman mundur 1 hari saat akhir pekan."
                className="input-field py-2.5 min-h-[76px]"
              />
            )}
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setEvalItem(null)}>
              Batal
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={evalSaving}>
              {evalSaving ? "Menyimpan..." : "Simpan Evaluasi"}
            </Button>
          </div>
        </form>
      </DialogModal>
    </div>
  );
}
