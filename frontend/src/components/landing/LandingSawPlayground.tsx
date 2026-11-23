"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowCounterClockwise,
  ArrowUpRight,
  ArrowsLeftRight,
  FunnelSimple,
  Info,
  ListNumbers,
  Package,
  Palette,
  Scales,
  SlidersHorizontal,
  Sparkle,
  Table,
  TrendDown,
  TrendUp,
} from "@phosphor-icons/react";
import {
  analyzeSawSensitivity,
  evaluateSaw,
  type SawAlternative,
  type SawCriterion,
} from "@/lib/saw/engine";
import { TactileSlider } from "@/components/ui/TactileSlider";
import { SawRadarComparison } from "@/components/saw/SawRadarComparison";
import { SawMatrixTable } from "@/components/saw/SawMatrixTable";
import { ScoreRing } from "@/components/saw/ScoreRing";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";

type PlaygroundMode = "kreator" | "supplier";
type PlaygroundView = "peringkat" | "radar" | "matriks";

interface CreatorMeta {
  estimasiHari: number;
  lokasi: string;
  foto: string;
  spesialis: string;
  kapasitas: boolean;
}

interface SupplierMeta {
  bahan: string;
  waktuKirimHari: number;
  tersedia: boolean;
  lokasi: string;
}

const CREATOR_RAW: Array<{
  id: string;
  name: string;
  values: { harga: number; rating: number; kesesuaian: number };
  meta: CreatorMeta;
}> = [
  {
    id: "k1",
    name: "Studio Karsa Rina",
    values: { harga: 180000, rating: 4.8, kesesuaian: 4.6 },
    meta: {
      estimasiHari: 3,
      lokasi: "Kec. Tembalang",
      foto: "/images/hero-umkm-kopi.jpg",
      spesialis: "Foto Menu Kopi & Roti",
      kapasitas: true,
    },
  },
  {
    id: "k2",
    name: "Bima Lensa Produk",
    values: { harga: 240000, rating: 4.9, kesesuaian: 5.0 },
    meta: {
      estimasiHari: 2,
      lokasi: "Kec. Semarang Tengah",
      foto: "/images/umkm-kuliner-sambal.jpg",
      spesialis: "Katalog Produk Bersih",
      kapasitas: true,
    },
  },
  {
    id: "k3",
    name: "Raka Cahaya Studio",
    values: { harga: 205000, rating: 4.7, kesesuaian: 4.7 },
    meta: {
      estimasiHari: 2,
      lokasi: "Kec. Banyumanik",
      foto: "/images/umkm-jamu-rempah.jpg",
      spesialis: "Foto Minuman & Jamu",
      kapasitas: true,
    },
  },
  {
    id: "k4",
    name: "Sari Visual Lokal",
    values: { harga: 150000, rating: 4.4, kesesuaian: 3.9 },
    meta: {
      estimasiHari: 4,
      lokasi: "Kec. Banyumanik",
      foto: "/images/umkm-kriya-fashion.jpg",
      spesialis: "Foto UMKM Pemula",
      kapasitas: true,
    },
  },
  {
    id: "k5",
    name: "Dimas Frame Studio",
    values: { harga: 125000, rating: 4.7, kesesuaian: 4.2 },
    meta: {
      estimasiHari: 14,
      lokasi: "Kec. Pedurungan",
      foto: "/images/umkm-batik-tenun.jpg",
      spesialis: "Foto Busana & Wastra",
      kapasitas: false,
    },
  },
];

const SUPPLIER_RAW: Array<{
  id: string;
  name: string;
  values: { harga: number; kualitas: number; waktu: number };
  meta: SupplierMeta;
}> = [
  {
    id: "s1",
    name: "CV Kemas Kraft Nusantara",
    values: { harga: 1350, kualitas: 4.7, waktu: 2 },
    meta: {
      bahan: "Pouch Kopi Kraft & Gelas Cup",
      waktuKirimHari: 2,
      tersedia: true,
      lokasi: "Kec. Semarang Tengah",
    },
  },
  {
    id: "s2",
    name: "UD Kemasan Prima Lokal",
    values: { harga: 1180, kualitas: 4.1, waktu: 3 },
    meta: {
      bahan: "Paper Cup & Dus Roti Cetak",
      waktuKirimHari: 3,
      tersedia: true,
      lokasi: "Kec. Pedurungan",
    },
  },
  {
    id: "s3",
    name: "Sentra Karton Banyumanik",
    values: { harga: 1520, kualitas: 4.9, waktu: 1 },
    meta: {
      bahan: "Kotak Kemasan & Tutup Gelas",
      waktuKirimHari: 1,
      tersedia: true,
      lokasi: "Kec. Banyumanik",
    },
  },
  {
    id: "s4",
    name: "Sinar Cetak Label Semarang",
    values: { harga: 1260, kualitas: 4.5, waktu: 2 },
    meta: {
      bahan: "Stiker Anti Air & Segel Cup",
      waktuKirimHari: 2,
      tersedia: true,
      lokasi: "Kec. Tembalang",
    },
  },
  {
    id: "s5",
    name: "Mitra Plastik Murah Jaya",
    values: { harga: 980, kualitas: 3.6, waktu: 5 },
    meta: {
      bahan: "Gelas Cup & Sedotan Bambu",
      waktuKirimHari: 5,
      tersedia: false,
      lokasi: "Kec. Pedurungan",
    },
  },
];

const KREATOR_PRESETS = [
  { id: "seimbang", label: "Seimbang", weights: { harga: 40, rating: 30, kesesuaian: 30 } },
  { id: "hemat", label: "Hemat Biaya", weights: { harga: 70, rating: 15, kesesuaian: 15 } },
  { id: "kualitas", label: "Kualitas & Rating", weights: { harga: 15, rating: 45, kesesuaian: 40 } },
  { id: "visual", label: "Gaya Visual", weights: { harga: 20, rating: 20, kesesuaian: 60 } },
];

const SUPPLIER_PRESETS = [
  { id: "seimbang", label: "Seimbang", weights: { harga: 40, kualitas: 35, waktu: 25 } },
  { id: "hemat", label: "Hemat Harga", weights: { harga: 65, kualitas: 20, waktu: 15 } },
  { id: "mutu", label: "Mutu Bahan", weights: { harga: 20, kualitas: 60, waktu: 20 } },
  { id: "cepat", label: "Kirim Cepat", weights: { harga: 20, kualitas: 25, waktu: 55 } },
];

export function LandingSawPlayground() {
  const prefersReduced = useReducedMotion();
  const [mode, setMode] = React.useState<PlaygroundMode>("kreator");
  const [view, setView] = React.useState<PlaygroundView>("peringkat");

  const [kreatorWeights, setKreatorWeights] = React.useState<Record<string, number>>({
    ...KREATOR_PRESETS[0].weights,
  });
  const [supplierWeights, setSupplierWeights] = React.useState<Record<string, number>>({
    ...SUPPLIER_PRESETS[0].weights,
  });
  const [activePreset, setActivePreset] = React.useState<string>("seimbang");
  const [savedBeforeTip, setSavedBeforeTip] = React.useState<Record<string, number> | null>(null);

  // Live BR-01 hard-constraint demo controls
  const [maxBudget, setMaxBudget] = React.useState<number>(300000);
  const [maxDeadlineDays, setMaxDeadlineDays] = React.useState<number>(5);
  const [maxDeliveryDays, setMaxDeliveryDays] = React.useState<number>(3);

  const presets = mode === "kreator" ? KREATOR_PRESETS : SUPPLIER_PRESETS;
  const activeWeights = mode === "kreator" ? kreatorWeights : supplierWeights;

  const setActiveWeights = React.useCallback(
    (next: Record<string, number>) => {
      if (mode === "kreator") setKreatorWeights(next);
      else setSupplierWeights(next);
    },
    [mode]
  );

  const alternatives: SawAlternative<CreatorMeta | SupplierMeta>[] = React.useMemo(() => {
    if (mode === "kreator") {
      return CREATOR_RAW.map((k) => {
        const reasons: string[] = [];
        if (!k.meta.kapasitas) reasons.push("Slot proyek sedang penuh");
        if (k.meta.estimasiHari > maxDeadlineDays) {
          reasons.push(`Estimasi ${k.meta.estimasiHari} hari melewati tenggat ${maxDeadlineDays} hari`);
        }
        if (k.values.harga > maxBudget) {
          reasons.push(`Tarif ${formatRupiah(k.values.harga)} melebihi batas ${formatRupiah(maxBudget)}`);
        }
        return {
          id: k.id,
          name: k.name,
          eligible: reasons.length === 0,
          ineligibleReason: reasons.join(" dan "),
          values: k.values,
          meta: k.meta,
        };
      });
    }

    return SUPPLIER_RAW.map((s) => {
      const reasons: string[] = [];
      if (!s.meta.tersedia) reasons.push("Stok pemasok sedang kosong minggu ini");
      if (s.meta.waktuKirimHari > maxDeliveryDays) {
        reasons.push(`Kirim ${s.meta.waktuKirimHari} hari melewati batas ${maxDeliveryDays} hari`);
      }
      return {
        id: s.id,
        name: s.name,
        eligible: reasons.length === 0,
        ineligibleReason: reasons.join(" dan "),
        values: s.values,
        meta: s.meta,
      };
    });
  }, [mode, maxBudget, maxDeadlineDays, maxDeliveryDays]);

  const criteria: SawCriterion[] = React.useMemo(() => {
    if (mode === "kreator") {
      return [
        {
          id: "harga",
          label: "Tarif Jasa",
          plainDescription: "Makin hemat tarifnya, makin tinggi nilainya (Biaya).",
          direction: "cost",
          weight: kreatorWeights.harga ?? 40,
          unit: "Rp",
        },
        {
          id: "rating",
          label: "Ulasan Kerja",
          plainDescription: "Rata rata ulasan dari UMKM Semarang sebelumnya (Manfaat).",
          direction: "benefit",
          weight: kreatorWeights.rating ?? 30,
        },
        {
          id: "kesesuaian",
          label: "Gaya Karya",
          plainDescription: "Skor kecocokan contoh foto 1 sampai 5 dari pemilik usaha (Manfaat).",
          direction: "benefit",
          weight: kreatorWeights.kesesuaian ?? 30,
        },
      ];
    }

    return [
      {
        id: "harga",
        label: "Harga Satuan",
        plainDescription: "Harga per unit bahan atau kemasan (Biaya: makin murah makin baik).",
        direction: "cost",
        weight: supplierWeights.harga ?? 40,
        unit: "Rp",
      },
      {
        id: "kualitas",
        label: "Mutu Bahan",
        plainDescription: "Penilaian ketebalan, konsistensi, dan kerapian bahan (Manfaat).",
        direction: "benefit",
        weight: supplierWeights.kualitas ?? 35,
      },
      {
        id: "waktu",
        label: "Kecepatan Kirim",
        plainDescription: "Lama pengiriman dalam hari kerja (Biaya: makin cepat makin baik).",
        direction: "cost",
        weight: supplierWeights.waktu ?? 25,
        unit: "hari",
      },
    ];
  }, [mode, kreatorWeights, supplierWeights]);

  const baselineEval = React.useMemo(() => {
    const baseWeights = presets[0].weights as Record<string, number>;
    return evaluateSaw(
      alternatives,
      criteria.map((c) => ({ ...c, weight: baseWeights[c.id] ?? 33 }))
    );
  }, [alternatives, criteria, presets]);

  const baselineRankMap = React.useMemo(() => {
    const map: Record<string, number> = {};
    baselineEval.ranked.forEach((r) => {
      map[r.alternative.id] = r.rank;
    });
    return map;
  }, [baselineEval]);

  const evaluation = React.useMemo(
    () => evaluateSaw(alternatives, criteria),
    [alternatives, criteria]
  );
  const sensitivity = React.useMemo(
    () => analyzeSawSensitivity(alternatives, criteria),
    [alternatives, criteria]
  );

  const topCandidate = evaluation.ranked[0];
  const runnerUp = evaluation.ranked[1];

  const winnerInsight = React.useMemo(() => {
    if (!topCandidate || !runnerUp) return null;
    const gap = topCandidate.score - runnerUp.score;
    let bestCritLabel = "";
    let bestDiff = -Infinity;
    for (const b1 of topCandidate.breakdown) {
      const b2 = runnerUp.breakdown.find((x) => x.criterionId === b1.criterionId);
      const diff = b1.contribution - (b2?.contribution ?? 0);
      if (diff > bestDiff) {
        bestDiff = diff;
        bestCritLabel = b1.label;
      }
    }
    return { gap, bestCritLabel };
  }, [topCandidate, runnerUp]);

  function switchMode(nextMode: PlaygroundMode) {
    setMode(nextMode);
    setActivePreset("seimbang");
    setSavedBeforeTip(null);
  }

  function applyPreset(presetId: string, nextWeights: Record<string, number>) {
    setSavedBeforeTip(null);
    setActivePreset(presetId);
    setActiveWeights({ ...nextWeights });
  }

  function handleResetAll() {
    setSavedBeforeTip(null);
    setActivePreset("seimbang");
    if (mode === "kreator") {
      setKreatorWeights({ ...KREATOR_PRESETS[0].weights });
      setMaxBudget(300000);
      setMaxDeadlineDays(5);
    } else {
      setSupplierWeights({ ...SUPPLIER_PRESETS[0].weights });
      setMaxDeliveryDays(3);
    }
  }

  function handleTryTippingPoint() {
    if (!sensitivity.tippingPoint) return;
    setSavedBeforeTip({ ...activeWeights });
    setActivePreset("custom");
    setActiveWeights({ ...sensitivity.tippingPoint.targetWeights });
  }

  function handleRestoreBeforeTip() {
    if (!savedBeforeTip) return;
    setActiveWeights(savedBeforeTip);
    setSavedBeforeTip(null);
  }

  const segmentColors = [
    "var(--color-accent)",
    "var(--color-success)",
    "var(--color-amber)",
  ];

  return (
    <section
      id="simulasi-saw"
      aria-labelledby="playground-heading"
      className="py-20 lg:py-26 border-t border-[var(--color-rule)] bg-studio-mist"
    >
      <div className="container-page relative z-10 space-y-7">
        {/* Header + Dual-Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2 max-w-[62ch]">
            <p className="caption-4 text-[var(--color-accent)] font-semibold uppercase tracking-wide">
              Mesin Keputusan Transparan (SAW)
            </p>
            <h2 id="playground-heading" className="heading-2 text-[var(--color-ink)]">
              Atur prioritas Anda, lihat mitra yang{" "}
              <span className="text-[var(--color-accent)]">paling pas</span>
            </h2>
            <p className="body-3 text-[var(--color-ink-2)]">
              Satu mesin adil untuk dua keputusan harian UMKM Semarang: memilih fotografer atau
              desainer lokal serta membandingkan pemasok bahan baku.
            </p>
          </div>

          {/* Scenario Switcher: Kreator vs Pemasok */}
          <div
            role="tablist"
            aria-label="Pilih simulasi keputusan SAW"
            className="inline-flex p-1 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--surface-elevated)] self-start lg:self-auto shadow-[var(--shadow-card)]"
          >
            {(
              [
                { id: "kreator", label: "Pilih Kreator Foto", icon: Palette },
                { id: "supplier", label: "Pilih Pemasok Bahan", icon: Package },
              ] as const
            ).map((tab) => {
              const selected = mode === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => switchMode(tab.id)}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-[var(--radius-pill)] body-5 cursor-pointer transition-colors",
                    selected
                      ? "text-[var(--color-accent-ink)] font-semibold"
                      : "text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId="saw-mode-pill"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                      }
                      className="absolute inset-0 rounded-[var(--radius-pill)] bg-[var(--color-accent)]"
                    />
                  )}
                  <Icon size={16} weight={selected ? "fill" : "regular"} aria-hidden="true" className="relative z-10" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Preset Strip + Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="caption-4 mr-1">Prioritas cepat:</span>
            {presets.map((preset) => {
              const active = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id, preset.weights as Record<string, number>)}
                  className={cn(
                    "relative min-h-[36px] px-3.5 rounded-[var(--radius-pill)] border body-5 cursor-pointer transition-colors",
                    active
                      ? "border-[var(--color-accent)] text-[var(--color-accent-ink)]"
                      : "border-[var(--color-rule)] bg-[var(--surface-elevated)] text-[var(--color-ink-2)] hover:border-[var(--color-rule-2)] hover:text-[var(--color-ink)]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="landing-saw-preset"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { duration: 0.26, ease: [0.22, 1, 0.36, 1] }
                      }
                      className="absolute inset-0 rounded-[var(--radius-pill)] bg-[var(--color-accent)]"
                    />
                  )}
                  <span className="relative z-10">{preset.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleResetAll}
            className="btn btn--secondary btn--sm"
          >
            <ArrowCounterClockwise size={15} weight="regular" aria-hidden="true" />
            <span>Atur Ulang</span>
          </button>
        </div>

        {/* Main 12-Col Interactive Studio */}
        <div
          data-kind="product"
          className="grid grid-cols-1 lg:grid-cols-12 gap-7 pt-5 border-t border-[var(--color-rule)] items-start"
        >
          {/* Left 5 Cols: Weight Sliders + Live Hard Constraints (BR-01) */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="surface-elevated p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--color-rule)]">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal
                    size={18}
                    weight="regular"
                    aria-hidden="true"
                    className="text-[var(--color-accent)]"
                  />
                  <h3 className="title-3 text-[var(--color-ink)]">Bobot Prioritas Usaha</h3>
                </div>
                <span className="font-mono text-xs text-[var(--color-accent)] font-semibold num">
                  Total 100%
                </span>
              </div>

              {evaluation.normalizedCriteria.map((c) => (
                <TactileSlider
                  key={`${mode}-${c.id}`}
                  id={`demo-slider-${mode}-${c.id}`}
                  label={c.label}
                  min={0}
                  max={100}
                  value={activeWeights[c.id] ?? 0}
                  readout={`${(c.normalizedWeight * 100).toFixed(0)}%`}
                  helperText={c.plainDescription}
                  onChange={(val) => {
                    setSavedBeforeTip(null);
                    setActivePreset("custom");
                    setActiveWeights({ ...activeWeights, [c.id]: val });
                  }}
                />
              ))}

              {evaluation.weightsAutoNormalized && (
                <p className="caption-4 pt-2 border-t border-[var(--color-rule)]">
                  Proporsi otomatis diseimbangkan menjadi 100% agar perbandingan tetap adil.
                </p>
              )}
            </div>

            {/* Interactive Hard Filter Box (BR-01 Live Demo) */}
            <div className="surface-card p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-2.5">
                <div className="flex items-center gap-2">
                  <FunnelSimple size={17} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
                  <h3 className="body-4 text-[var(--color-ink)]">Uji Saringan Syarat Wajib</h3>
                </div>
                <span className="caption-4 font-mono num text-[var(--color-accent)]">
                  {evaluation.ranked.length} lolos / {evaluation.excluded.length} gugur
                </span>
              </div>

              {mode === "kreator" ? (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <span className="caption-4 text-[var(--color-ink-2)] block">Batas anggaran maksimal</span>
                    <div className="grid grid-cols-3 gap-2">
                      {[190000, 220000, 300000].map((val) => (
                        <button
                          key={val}
                          type="button"
                          aria-pressed={maxBudget === val}
                          onClick={() => setMaxBudget(val)}
                          className={cn(
                            "min-h-[34px] px-2 rounded-[8px] border caption-4 font-mono num cursor-pointer transition-colors",
                            maxBudget === val
                              ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] font-semibold"
                              : "border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)]"
                          )}
                        >
                          {val === 300000 ? "Semua" : formatRupiah(val)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="caption-4 text-[var(--color-ink-2)] block">Tenggat pengerjaan maksimal</span>
                    <div className="grid grid-cols-3 gap-2">
                      {[2, 3, 5].map((days) => (
                        <button
                          key={days}
                          type="button"
                          aria-pressed={maxDeadlineDays === days}
                          onClick={() => setMaxDeadlineDays(days)}
                          className={cn(
                            "min-h-[34px] px-2 rounded-[8px] border caption-4 font-mono num cursor-pointer transition-colors",
                            maxDeadlineDays === days
                              ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] font-semibold"
                              : "border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)]"
                          )}
                        >
                          Maks {days} hari
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <span className="caption-4 text-[var(--color-ink-2)] block">Batas waktu kirim maksimal</span>
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3].map((days) => (
                      <button
                        key={days}
                        type="button"
                        aria-pressed={maxDeliveryDays === days}
                        onClick={() => setMaxDeliveryDays(days)}
                        className={cn(
                          "min-h-[34px] px-2 rounded-[8px] border caption-4 font-mono num cursor-pointer transition-colors",
                          maxDeliveryDays === days
                            ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] font-semibold"
                            : "border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)]"
                        )}
                      >
                        Maks {days} hari
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <p className="caption-4 text-[var(--color-muted)]">
                Kandidat yang tidak memenuhi syarat anggaran, tenggat, atau stok langsung dipisahkan
                sebelum perhitungan skor dimulai.
              </p>
            </div>
          </div>

          {/* Right 7 Cols: View Switcher + Insight + Cards / Radar / Matrix */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* View Tabs + Legend */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Mode tampilan hasil SAW"
                className="inline-flex flex-wrap gap-1.5"
              >
                {(
                  [
                    { id: "peringkat", label: "Peringkat", icon: ListNumbers },
                    { id: "radar", label: "Duel Radar", icon: ArrowsLeftRight },
                    { id: "matriks", label: "Matriks SAW", icon: Table },
                  ] as const
                ).map((t) => {
                  const selected = view === t.id;
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setView(t.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[var(--radius-input)] border body-5 cursor-pointer transition-colors",
                        selected
                          ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-paper)] font-semibold"
                          : "border-[var(--color-rule)] bg-[var(--surface-elevated)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                      )}
                    >
                      <Icon size={15} weight={selected ? "fill" : "regular"} aria-hidden="true" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 caption-4">
                {evaluation.normalizedCriteria.map((c, idx) => (
                  <span key={c.id} className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: segmentColors[idx % segmentColors.length] }}
                    />
                    <span>{c.label}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Winner Insight + Visual Stability Meter */}
            {winnerInsight && topCandidate && runnerUp && (
              <div className="rounded-[var(--radius-card)] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] px-4 py-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <Sparkle
                    size={18}
                    weight="fill"
                    aria-hidden="true"
                    className="text-[var(--color-accent)] shrink-0 mt-0.5"
                  />
                  <p className="body-6 text-[var(--color-ink)]">
                    <strong>{topCandidate.alternative.name}</strong> memimpin dengan selisih{" "}
                    <strong className="font-mono num">
                      +{Math.max(1, Math.round(winnerInsight.gap * 100))}%
                    </strong>{" "}
                    dari <strong>{runnerUp.alternative.name}</strong> karena unggul di kriteria{" "}
                    <strong>{winnerInsight.bestCritLabel}</strong>.
                  </p>
                </div>

                {/* Stability Visual Meter Bar */}
                <div className="pt-2.5 border-t border-[var(--color-rule)] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 caption-4 font-mono num text-[var(--color-ink)]">
                      <Scales size={14} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
                      <span>
                        Ketahanan Pilihan: <strong>{sensitivity.stabilityPercent}%</strong> (
                        {sensitivity.status === "STABIL"
                          ? "Stabil"
                          : sensitivity.status === "CUKUP_STABIL"
                          ? "Cukup Stabil"
                          : "Sensitif"}
                        )
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {savedBeforeTip && (
                        <button
                          type="button"
                          onClick={handleRestoreBeforeTip}
                          className="btn btn--quiet btn--sm"
                        >
                          Kembalikan
                        </button>
                      )}
                      {sensitivity.tippingPoint && (
                        <button
                          type="button"
                          onClick={handleTryTippingPoint}
                          className="btn btn--secondary btn--sm"
                        >
                          Coba Geser ke Titik Balik
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="h-2 w-full rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-300",
                        sensitivity.status === "STABIL"
                          ? "bg-[var(--color-success)]"
                          : sensitivity.status === "CUKUP_STABIL"
                          ? "bg-[var(--color-accent)]"
                          : "bg-[var(--color-amber)]"
                      )}
                      style={{ width: `${Math.max(8, sensitivity.stabilityPercent)}%` }}
                    />
                  </div>

                  <p className="caption-4 text-[var(--color-ink-2)]">
                    {sensitivity.tippingPoint
                      ? `Titik balik: peringkat #1 berpindah ke ${sensitivity.tippingPoint.newWinnerName} bila ${sensitivity.tippingPoint.criterionLabel} dinaikkan ke ${sensitivity.tippingPoint.toPercent}%.`
                      : "Keunggulan bertahan stabil di seluruh skenario uji geser bobot."}
                  </p>
                </div>
              </div>
            )}

            {/* Empty State if filters are too strict */}
            {evaluation.ranked.length === 0 ? (
              <div className="surface-card p-7 text-center space-y-3">
                <p className="title-2 text-[var(--color-ink)]">
                  Tidak ada kandidat yang memenuhi syarat batas saat ini
                </p>
                <p className="body-6 text-[var(--color-ink-2)]">
                  Longgarkan batas anggaran atau tenggat waktu di sebelah kiri agar kandidat kembali
                  masuk penilaian.
                </p>
                <button type="button" onClick={handleResetAll} className="btn btn--secondary btn--sm">
                  Longgarkan Syarat
                </button>
              </div>
            ) : view === "radar" ? (
              <SawRadarComparison ranked={evaluation.ranked} criteria={criteria} />
            ) : view === "matriks" ? (
              <SawMatrixTable evaluation={evaluation} />
            ) : (
              <div className="flex flex-col gap-3">
                {evaluation.ranked.map((row) => {
                  const isTop = row.rank === 1;
                  const prevRank = baselineRankMap[row.alternative.id] ?? row.rank;
                  const delta = prevRank - row.rank;
                  const matchPct = Math.round(row.score * 100);
                  const creatorMeta = mode === "kreator" ? (row.alternative.meta as CreatorMeta) : null;
                  const supplierMeta = mode === "supplier" ? (row.alternative.meta as SupplierMeta) : null;

                  return (
                    <motion.div
                      layout={!prefersReduced}
                      key={`${mode}-${row.alternative.id}`}
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { duration: 0.38, ease: [0.22, 1, 0.36, 1] }
                      }
                      className={cn(
                        "rounded-[var(--radius-card)] border p-4 flex flex-col gap-3 transition-colors",
                        isTop
                          ? "border-[var(--color-accent)] bg-[var(--surface-elevated)] shadow-[var(--shadow-elevated)]"
                          : "border-[var(--color-rule)] bg-[var(--surface-elevated)] shadow-[var(--shadow-card)]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                          {creatorMeta ? (
                            <div className="relative h-14 w-16 shrink-0 rounded-[8px] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
                              <Image
                                src={creatorMeta.foto}
                                alt={`Contoh karya ${row.alternative.name}`}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                              <span
                                className={cn(
                                  "absolute top-1 left-1 px-1.5 py-0.5 rounded-[4px] font-mono text-[10px] font-bold num",
                                  isTop
                                    ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                                    : "bg-[var(--color-ink)] text-[var(--color-paper)]"
                                )}
                              >
                                #{row.rank}
                              </span>
                            </div>
                          ) : (
                            <span
                              className={cn(
                                "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-mono text-sm font-semibold num",
                                isTop
                                  ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                                  : "bg-[var(--color-paper-2)] border border-[var(--color-rule)] text-[var(--color-ink)]"
                              )}
                            >
                              #{row.rank}
                            </span>
                          )}

                          <div className="min-w-0 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="body-1 text-[var(--color-ink)] truncate">
                                {row.alternative.name}
                              </p>
                              {isTop && (
                                <span className="px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4 font-semibold">
                                  Paling Cocok
                                </span>
                              )}
                              {delta > 0 && (
                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-success-subtle)] text-[var(--color-success)] font-mono text-xs font-semibold">
                                  <TrendUp size={12} weight="bold" aria-hidden="true" />+{delta}
                                </span>
                              )}
                              {delta < 0 && (
                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-amber-subtle)] text-[var(--color-ink)] font-mono text-xs font-semibold">
                                  <TrendDown size={12} weight="bold" aria-hidden="true" />
                                  {delta}
                                </span>
                              )}
                            </div>

                            {creatorMeta && (
                              <p className="caption-4 num text-[var(--color-ink-2)]">
                                {formatRupiah(row.alternative.values.harga)}, ulasan{" "}
                                {row.alternative.values.rating.toFixed(1)}/5, selesai{" "}
                                {creatorMeta.estimasiHari} hari, {creatorMeta.lokasi}
                              </p>
                            )}
                            {supplierMeta && (
                              <p className="caption-4 num text-[var(--color-ink-2)]">
                                {supplierMeta.bahan}, {formatRupiah(row.alternative.values.harga)}/unit,
                                mutu {row.alternative.values.kualitas.toFixed(1)}/5, kirim{" "}
                                {supplierMeta.waktuKirimHari} hari
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="hidden sm:block text-right">
                            <span className="caption-4 font-mono num text-[var(--color-muted)] block">
                              Skor SAW
                            </span>
                            <span className="body-4 font-mono num text-[var(--color-ink)]">
                              {row.score.toFixed(3)}
                            </span>
                          </div>
                          <ScoreRing percent={matchPct} highlight={isTop} />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div
                          className="h-2.5 w-full rounded-full bg-[var(--color-paper-2)] overflow-hidden flex"
                          role="img"
                          aria-label={`Kontribusi skor ${row.alternative.name}`}
                        >
                          {row.breakdown.map((b, idx) => (
                            <div
                              key={b.criterionId}
                              style={{
                                width: `${Math.max(0, b.contribution * 100)}%`,
                                backgroundColor: segmentColors[idx % segmentColors.length],
                              }}
                              className="h-full transition-all duration-300"
                              title={`${b.label}: +${Math.round(b.contribution * 100)} poin`}
                            />
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 caption-4 num">
                          {row.breakdown.map((b) => (
                            <span key={b.criterionId}>
                              {b.label}: +{Math.round(b.contribution * 100)} poin
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* Excluded Candidates Callout */}
            {evaluation.excluded.length > 0 && (
              <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-4 py-3 flex items-start gap-2.5">
                <Info
                  size={18}
                  weight="regular"
                  aria-hidden="true"
                  className="text-[var(--color-amber)] shrink-0 mt-0.5"
                />
                <p className="caption-2 text-[var(--color-ink-2)]">
                  <strong>
                    {evaluation.excluded.length} kandidat tidak ikut dihitung (BR-01):
                  </strong>{" "}
                  {evaluation.excluded.map((e) => `${e.name} (${e.ineligibleReason})`).join("; ")}.
                </p>
              </div>
            )}

            {/* Actionable CTA Strip */}
            <div className="pt-3 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3">
              <p className="caption-2 text-[var(--color-ink-2)]">
                Ingin membandingkan data usaha Anda sendiri dan menyimpan riwayat keputusannya?
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Link href="/kreator-lokal" className="btn btn--secondary btn--sm">
                  <span>Galeri Kreator</span>
                  <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
                </Link>
                <Link href="/masuk" className="btn btn--primary btn--sm">
                  <span>Coba Akun Demo UMKM</span>
                  <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
