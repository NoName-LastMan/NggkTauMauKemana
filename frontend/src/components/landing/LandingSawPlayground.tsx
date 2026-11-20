"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Info,
  SlidersHorizontal,
  ArrowCounterClockwise,
  Sparkle,
  TrendUp,
  TrendDown,
  Scales,
} from "@phosphor-icons/react";
import {
  analyzeSawSensitivity,
  evaluateSaw,
  type SawAlternative,
  type SawCriterion,
} from "@/lib/saw/engine";
import { TactileSlider } from "@/components/ui/TactileSlider";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";

const SAMPLE_ALTERNATIVES: SawAlternative<{ estimasiHari: number; lokasi: string }>[] = [
  {
    id: "k1",
    name: "Studio Karsa Rina",
    eligible: true,
    values: { harga: 180000, rating: 4.8, kesesuaian: 4.5 },
    meta: { estimasiHari: 3, lokasi: "Kec. Tembalang" },
  },
  {
    id: "k2",
    name: "Bima Lensa Produk",
    eligible: true,
    values: { harga: 240000, rating: 4.9, kesesuaian: 5.0 },
    meta: { estimasiHari: 2, lokasi: "Kec. Semarang Tengah" },
  },
  {
    id: "k3",
    name: "Sari Visual Lokal",
    eligible: true,
    values: { harga: 150000, rating: 4.4, kesesuaian: 3.8 },
    meta: { estimasiHari: 4, lokasi: "Kec. Banyumanik" },
  },
  {
    id: "k4",
    name: "Dimas Frame Studio",
    eligible: false,
    ineligibleReason: "Kapasitas penuh sebelum tenggat 5 hari",
    values: { harga: 125000, rating: 4.7, kesesuaian: 4.2 },
    meta: { estimasiHari: 14, lokasi: "Kec. Pedurungan" },
  },
];

const SCENARIO_PRESETS = [
  { id: "seimbang", label: "Seimbang", weights: { harga: 40, rating: 30, kesesuaian: 30 } },
  { id: "hemat", label: "Hemat Biaya", weights: { harga: 70, rating: 15, kesesuaian: 15 } },
  { id: "kualitas", label: "Kualitas & Rating", weights: { harga: 15, rating: 45, kesesuaian: 40 } },
  { id: "visual", label: "Gaya Visual", weights: { harga: 20, rating: 20, kesesuaian: 60 } },
] as const;

const DEFAULT_WEIGHTS = SCENARIO_PRESETS[0].weights;

export function LandingSawPlayground() {
  const prefersReduced = useReducedMotion();
  const [weights, setWeights] = React.useState<{ harga: number; rating: number; kesesuaian: number }>({
    ...DEFAULT_WEIGHTS,
  });
  const [activePreset, setActivePreset] = React.useState<string>("seimbang");
  const [savedBeforeTip, setSavedBeforeTip] = React.useState<{
    harga: number;
    rating: number;
    kesesuaian: number;
  } | null>(null);

  const criteria: SawCriterion[] = [
    {
      id: "harga",
      label: "Harga Jasa",
      plainDescription: "Makin hemat tarif jasa, makin tinggi nilai normalisasinya (Cost).",
      direction: "cost",
      weight: weights.harga,
      unit: "Rp",
    },
    {
      id: "rating",
      label: "Rating Histori",
      plainDescription: "Rata-rata penilaian kerja sama sebelumnya yang tercatat (Benefit).",
      direction: "benefit",
      weight: weights.rating,
    },
    {
      id: "kesesuaian",
      label: "Kesesuaian Portofolio",
      plainDescription: "Skor kecocokan gaya visual 1–5 dari pemilik usaha (Benefit).",
      direction: "benefit",
      weight: weights.kesesuaian,
    },
  ];

  const baselineEval = React.useMemo(
    () =>
      evaluateSaw(SAMPLE_ALTERNATIVES, [
        { id: "harga", label: "Harga Jasa", plainDescription: "", direction: "cost", weight: 40 },
        { id: "rating", label: "Rating Histori", plainDescription: "", direction: "benefit", weight: 30 },
        { id: "kesesuaian", label: "Kesesuaian Portofolio", plainDescription: "", direction: "benefit", weight: 30 },
      ]),
    []
  );
  const baselineRankMap = React.useMemo(() => {
    const map: Record<string, number> = {};
    baselineEval.ranked.forEach((r) => {
      map[r.alternative.id] = r.rank;
    });
    return map;
  }, [baselineEval]);

  const evaluation = evaluateSaw(SAMPLE_ALTERNATIVES, criteria);
  const sensitivity = analyzeSawSensitivity(SAMPLE_ALTERNATIVES, criteria);
  const topCandidate = evaluation.ranked[0];
  const runnerUp = evaluation.ranked[1];

  // Head-to-head winner insight in plain Indonesian
  const winnerInsight = (() => {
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
    return {
      gap,
      bestCritLabel,
      bestDiff,
      tight: gap < 0.035,
    };
  })();

  function applyPreset(presetId: string, nextWeights: { harga: number; rating: number; kesesuaian: number }) {
    setSavedBeforeTip(null);
    setActivePreset(presetId);
    setWeights({ ...nextWeights });
  }

  function handleTryTippingPoint() {
    if (!sensitivity.tippingPoint) return;
    setSavedBeforeTip({ ...weights });
    const next = sensitivity.tippingPoint.targetWeights;
    setActivePreset("custom");
    setWeights({
      harga: next.harga ?? weights.harga,
      rating: next.rating ?? weights.rating,
      kesesuaian: next.kesesuaian ?? weights.kesesuaian,
    });
  }

  function handleRestoreBeforeTip() {
    if (!savedBeforeTip) return;
    setWeights(savedBeforeTip);
    setSavedBeforeTip(null);
  }

  return (
    <section id="simulasi-saw" aria-labelledby="playground-heading" className="py-20 lg:py-28">
      <div className="container-page">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="space-y-2 max-w-[62ch]">
            <h2 id="playground-heading" className="heading-2 text-[var(--color-ink)]">
              Uji langsung bagaimana bobot mengubah{" "}
              <span className="text-[var(--color-accent)]">peringkat</span> kreator
            </h2>
            <p className="body-3 text-[var(--color-ink-2)]">
              Pilih skenario 1-klik atau geser bobot prioritas untuk melihat perubahan peringkat dan
              alasan keunggulan kandidat #1 secara seketika.
            </p>
          </div>
          <button
            type="button"
            onClick={() => applyPreset("seimbang", DEFAULT_WEIGHTS)}
            className="btn btn--secondary btn--sm self-start lg:self-auto"
          >
            <ArrowCounterClockwise size={16} weight="regular" aria-hidden="true" />
            <span>Atur Ulang Bobot</span>
          </button>
        </div>

        {/* 1-Click Scenario Preset Bar with layoutId highlight */}
        <div className="flex flex-wrap items-center gap-2 mb-5">
          <span className="caption-4 mr-1">Skenario cepat:</span>
          {SCENARIO_PRESETS.map((preset) => {
            const active = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id, preset.weights)}
                className={cn(
                  "relative min-h-[38px] px-3.5 rounded-[var(--radius-pill)] border body-5 cursor-pointer transition-colors",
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
                        : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                    }
                    className="absolute inset-0 rounded-[var(--radius-pill)] bg-[var(--color-accent)]"
                  />
                )}
                <span className="relative z-10">{preset.label}</span>
              </button>
            );
          })}
        </div>

        <div
          data-kind="product"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-5 sm:p-7"
        >
          {/* Left: Tactile Sliders */}
          <div className="lg:col-span-5 flex flex-col gap-5 surface-elevated p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--color-rule)]">
              <div className="flex items-center gap-2">
                <SlidersHorizontal
                  size={18}
                  weight="regular"
                  aria-hidden="true"
                  className="text-[var(--color-accent)]"
                />
                <h3 className="title-3 text-[var(--color-ink)]">Prioritas Kriteria</h3>
              </div>
              <span className="font-mono text-[var(--text-xs)] text-[var(--color-muted)] num">
                Total input: {evaluation.rawWeightSum}
              </span>
            </div>

            {evaluation.normalizedCriteria.map((c) => (
              <TactileSlider
                key={c.id}
                id={`demo-slider-${c.id}`}
                label={c.label}
                min={0}
                max={100}
                value={weights[c.id as keyof typeof weights]}
                readout={`${(c.normalizedWeight * 100).toFixed(0)}%`}
                helperText={c.plainDescription}
                onChange={(val) => {
                  setSavedBeforeTip(null);
                  setActivePreset("custom");
                  setWeights((prev) => ({ ...prev, [c.id]: val }));
                }}
              />
            ))}

            {evaluation.weightsAutoNormalized && (
              <p className="caption-4 p-3 rounded-[8px] bg-[var(--color-paper-2)] border border-[var(--color-rule)]">
                Total input tidak sama dengan 100, sehingga bobot otomatis dinormalkan proporsional
                ke 100%.
              </p>
            )}
          </div>

          {/* Right: Live FLIP Ranking + Head-to-Head Insight */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Criteria Legend */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="body-4 text-[var(--color-ink)]">
                Rekomendasi Teratas:{" "}
                <span className="text-[var(--color-accent)]">
                  {topCandidate ? topCandidate.alternative.name : "-"}
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-3 caption-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-accent)]" />
                  Harga
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-ink-2)]" />
                  Rating
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-amber)]" />
                  Portofolio
                </span>
              </div>
            </div>

            {/* UI Innovation: Head-to-Head Diff + SAW Robustness Meter & Tipping Point */}
            {winnerInsight && topCandidate && runnerUp && (
              <div className="rounded-[10px] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] px-4 py-3.5 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <Sparkle
                    size={17}
                    weight="fill"
                    aria-hidden="true"
                    className="text-[var(--color-accent)] shrink-0 mt-0.5"
                  />
                  <p className="caption-2 text-[var(--color-ink)]">
                    <strong>{topCandidate.alternative.name}</strong> unggul{" "}
                    <strong className="font-mono num">+{winnerInsight.gap.toFixed(3)}</strong> dari{" "}
                    <strong>{runnerUp.alternative.name}</strong>, pembeda terbesar di{" "}
                    <strong>{winnerInsight.bestCritLabel}</strong>.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--color-rule)]">
                  <div className="flex flex-wrap items-center gap-2 caption-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--surface-elevated)] border border-[var(--color-rule)] text-[var(--color-ink)] font-mono num">
                      <Scales size={13} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
                      <span>
                        Ketahanan: {sensitivity.stabilityPercent}% (
                        {sensitivity.status === "STABIL"
                          ? "Stabil"
                          : sensitivity.status === "CUKUP_STABIL"
                            ? "Cukup Stabil"
                            : "Sensitif"}
                        )
                      </span>
                    </span>
                    {sensitivity.tippingPoint ? (
                      <span className="text-[var(--color-ink-2)]">
                        Titik balik jika {sensitivity.tippingPoint.criterionLabel} naik ke{" "}
                        <strong className="font-mono num">{sensitivity.tippingPoint.toPercent}%</strong>
                      </span>
                    ) : (
                      <span className="text-[var(--color-ink-2)]">
                        Dominan pada semua variasi bobot
                      </span>
                    )}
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
                        Uji Titik Balik
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3">
              {evaluation.ranked.map((row) => {
                const isTop = row.rank === 1;
                const prevRank = baselineRankMap[row.alternative.id] ?? row.rank;
                const delta = prevRank - row.rank;
                const hargaCont = row.breakdown.find((b) => b.criterionId === "harga")?.contribution ?? 0;
                const ratingCont = row.breakdown.find((b) => b.criterionId === "rating")?.contribution ?? 0;
                const fitCont = row.breakdown.find((b) => b.criterionId === "kesesuaian")?.contribution ?? 0;

                return (
                  <motion.div
                    layout={!prefersReduced}
                    key={row.alternative.id}
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
                    }
                    className={cn(
                      "rounded-[10px] border p-4 flex flex-col gap-3 transition-colors",
                      isTop
                        ? "border-[var(--color-accent)] bg-[var(--surface-elevated)] shadow-[var(--shadow-elevated)]"
                        : "border-[var(--color-rule)] bg-[var(--surface-elevated)] shadow-[var(--shadow-card)]"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={cn(
                            "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-[var(--text-sm)] font-semibold num",
                            isTop
                              ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                              : "bg-[var(--color-paper-2)] border border-[var(--color-rule)] text-[var(--color-ink)]"
                          )}
                        >
                          #{row.rank}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="body-1 text-[var(--color-ink)] truncate">
                              {row.alternative.name}
                            </p>
                            {isTop && (
                              <span className="px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4">
                                Teratas
                              </span>
                            )}
                            {delta > 0 && (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] font-mono text-[11px] font-semibold">
                                <TrendUp size={12} weight="bold" aria-hidden="true" />+{delta}
                              </span>
                            )}
                            {delta < 0 && (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-amber-subtle)] text-[var(--color-ink)] font-mono text-[11px] font-semibold">
                                <TrendDown size={12} weight="bold" aria-hidden="true" />
                                {delta}
                              </span>
                            )}
                          </div>
                          <p className="caption-4 num">
                            {formatRupiah(row.alternative.values.harga)} / Rating{" "}
                            {row.alternative.values.rating.toFixed(1)} / Portofolio{" "}
                            {row.alternative.values.kesesuaian.toFixed(1)} / {row.alternative.meta.lokasi}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="caption-4 block">Skor SAW</span>
                        <span className="font-mono text-[var(--text-lg)] font-semibold text-[var(--color-ink)] num">
                          {row.score.toFixed(3)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div
                        className="h-3 w-full rounded-full bg-[var(--color-paper-2)] overflow-hidden flex"
                        role="img"
                        aria-label={`Kontribusi skor ${row.alternative.name}: Harga ${hargaCont.toFixed(2)}, Rating ${ratingCont.toFixed(2)}, Portofolio ${fitCont.toFixed(2)}`}
                      >
                        <div
                          style={{ width: `${Math.max(0, hargaCont * 100)}%` }}
                          className="h-full bg-[var(--color-accent)] transition-opacity duration-300 ease-[var(--ease-out)]"
                          title={`Kontribusi Harga: +${hargaCont.toFixed(3)}`}
                        />
                        <div
                          style={{ width: `${Math.max(0, ratingCont * 100)}%` }}
                          className="h-full bg-[var(--color-ink-2)] transition-opacity duration-300 ease-[var(--ease-out)]"
                          title={`Kontribusi Rating: +${ratingCont.toFixed(3)}`}
                        />
                        <div
                          style={{ width: `${Math.max(0, fitCont * 100)}%` }}
                          className="h-full bg-[var(--color-amber)] transition-opacity duration-300 ease-[var(--ease-out)]"
                          title={`Kontribusi Portofolio: +${fitCont.toFixed(3)}`}
                        />
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 caption-4 num">
                        <span>Harga: +{hargaCont.toFixed(3)}</span>
                        <span>Rating: +{ratingCont.toFixed(3)}</span>
                        <span>Portofolio: +{fitCont.toFixed(3)}</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {evaluation.excluded.length > 0 && (
              <div className="rounded-[8px] border border-[var(--color-rule)] bg-[var(--surface-elevated)] p-3.5 flex items-start gap-2.5">
                <Info
                  size={18}
                  weight="regular"
                  aria-hidden="true"
                  className="text-[var(--color-amber)] shrink-0 mt-0.5"
                />
                <p className="caption-2 text-[var(--color-ink-2)]">
                  <strong>
                    {evaluation.excluded.length} kreator disaring keluar sebelum perhitungan:
                  </strong>{" "}
                  {evaluation.excluded.map((e) => `${e.name} (${e.ineligibleReason})`).join("; ")}.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
