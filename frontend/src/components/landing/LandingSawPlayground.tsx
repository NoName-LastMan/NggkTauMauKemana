"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Info, SlidersHorizontal, ArrowCounterClockwise } from "@phosphor-icons/react";
import { evaluateSaw, type SawAlternative, type SawCriterion } from "@/lib/saw/engine";
import { formatRupiah } from "@/lib/validators";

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
    ineligibleReason: "Kapasitas penuh sebelum tenggat 5 hari (dikeluarkan aturan BR-01)",
    values: { harga: 125000, rating: 4.7, kesesuaian: 4.2 },
    meta: { estimasiHari: 14, lokasi: "Kec. Pedurungan" },
  },
];

const DEFAULT_WEIGHTS = {
  harga: 40,
  rating: 30,
  kesesuaian: 30,
};

export function LandingSawPlayground() {
  const [weights, setWeights] = React.useState(DEFAULT_WEIGHTS);

  const criteria: SawCriterion[] = [
    {
      id: "harga",
      label: "Harga Jasa",
      plainDescription: "Kriteria Cost: makin hemat tarif jasa, makin tinggi nilainya.",
      direction: "cost",
      weight: weights.harga,
      unit: "Rp",
    },
    {
      id: "rating",
      label: "Rating Histori",
      plainDescription: "Kriteria Benefit: nilai rata kerja sama sebelumnya yang tercatat.",
      direction: "benefit",
      weight: weights.rating,
    },
    {
      id: "kesesuaian",
      label: "Kesesuaian Portofolio",
      plainDescription: "Kriteria Benefit: skor kecocokan gaya visual 1 sampai 5 dari pemilik.",
      direction: "benefit",
      weight: weights.kesesuaian,
    },
  ];

  const evaluation = evaluateSaw(SAMPLE_ALTERNATIVES, criteria);
  const topCandidate = evaluation.ranked[0];

  return (
    <section aria-labelledby="playground-heading" className="py-20 lg:py-28">
      <div className="container-page">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-2 max-w-[64ch]">
            <h2 id="playground-heading" className="heading-2 text-[var(--color-ink)]">
              Uji langsung cara mesin SAW menentukan peringkat kreator
            </h2>
            <p className="body-3 text-[var(--color-ink-2)]">
              Geser bobot prioritas di bawah untuk melihat bagaimana peringkat dan kontribusi tiap
              kriteria berubah seketika. Data ini adalah simulasi contoh.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setWeights(DEFAULT_WEIGHTS)}
            className="btn btn--secondary btn--sm self-start lg:self-auto"
          >
            <ArrowCounterClockwise size={16} weight="regular" aria-hidden="true" />
            <span>Atur Ulang Bobot</span>
          </button>
        </div>

        <div
          data-kind="product"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-5 sm:p-8"
        >
          {/* Left: Interactive Weight Sliders */}
          <div className="lg:col-span-5 flex flex-col gap-5 bg-[var(--color-paper)] rounded-[10px] border border-[var(--color-rule)] p-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--color-rule)]">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={18} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
                <h3 className="title-3 text-[var(--color-ink)]">Uji Sensitivitas Bobot</h3>
              </div>
              <span className="font-mono text-[var(--text-xs)] text-[var(--color-muted)] num">
                Total input: {evaluation.rawWeightSum}
              </span>
            </div>

            {evaluation.normalizedCriteria.map((c) => (
              <div key={c.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor={`demo-slider-${c.id}`} className="body-4 text-[var(--color-ink)]">
                    {c.label}
                  </label>
                  <span className="font-mono text-[var(--text-sm)] font-semibold text-[var(--color-accent)] num">
                    {(c.normalizedWeight * 100).toFixed(0)}%
                  </span>
                </div>
                <input
                  id={`demo-slider-${c.id}`}
                  type="range"
                  min={0}
                  max={100}
                  value={weights[c.id as keyof typeof weights]}
                  onChange={(e) =>
                    setWeights((prev) => ({
                      ...prev,
                      [c.id]: Number(e.target.value),
                    }))
                  }
                  className="w-full min-h-[36px] accent-[var(--color-accent)] cursor-pointer"
                />
                <p className="caption-4">{c.plainDescription}</p>
              </div>
            ))}

            {evaluation.weightsAutoNormalized && (
              <p className="caption-4 p-3 rounded-[8px] bg-[var(--color-paper-2)] border border-[var(--color-rule)]">
                Jumlah input tidak sama dengan 100, sehingga bobot otomatis dinormalkan ke total 1.00
                (FR-34).
              </p>
            )}
          </div>

          {/* Right: Live FLIP Ranking & Stacked Contribution Bars */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <p className="body-4 text-[var(--color-ink)]">
                Peringkat Rekomendasi Saat Ini:{" "}
                <span className="text-[var(--color-accent)]">
                  {topCandidate ? topCandidate.alternative.name : "-"}
                </span>
              </p>
              <span className="caption-4">Simulasi Contoh</span>
            </div>

            <div className="flex flex-col gap-3">
              {evaluation.ranked.map((row) => {
                const hargaCont = row.breakdown.find((b) => b.criterionId === "harga")?.contribution ?? 0;
                const ratingCont = row.breakdown.find((b) => b.criterionId === "rating")?.contribution ?? 0;
                const fitCont = row.breakdown.find((b) => b.criterionId === "kesesuaian")?.contribution ?? 0;

                return (
                  <motion.div
                    layout
                    key={row.alternative.id}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 flex flex-col gap-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] font-mono text-[var(--text-sm)] font-semibold text-[var(--color-ink)] num">
                          #{row.rank}
                        </span>
                        <div className="min-w-0">
                          <p className="body-1 text-[var(--color-ink)] truncate">
                            {row.alternative.name}
                          </p>
                          <p className="caption-4 num">
                            {formatRupiah(row.alternative.values.harga)} / Rating{" "}
                            {row.alternative.values.rating.toFixed(1)} / Portofolio{" "}
                            {row.alternative.values.kesesuaian.toFixed(1)}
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

                    {/* Stacked Contribution Bar (CSS transform scaleX / segmented width) */}
                    <div className="space-y-1">
                      <div
                        className="h-3 w-full rounded-full bg-[var(--color-paper-2)] overflow-hidden flex"
                        role="img"
                        aria-label={`Kontribusi skor ${row.alternative.name}: Harga ${hargaCont.toFixed(2)}, Rating ${ratingCont.toFixed(2)}, Portofolio ${fitCont.toFixed(2)}`}
                      >
                        <div
                          style={{ width: `${Math.max(0, hargaCont * 100)}%` }}
                          className="h-full bg-[var(--color-accent)] transition-opacity duration-200 ease-[var(--ease-out)]"
                          title={`Kontribusi Harga: ${hargaCont.toFixed(3)}`}
                        />
                        <div
                          style={{ width: `${Math.max(0, ratingCont * 100)}%` }}
                          className="h-full bg-[var(--color-ink-2)] transition-opacity duration-200 ease-[var(--ease-out)]"
                          title={`Kontribusi Rating: ${ratingCont.toFixed(3)}`}
                        />
                        <div
                          style={{ width: `${Math.max(0, fitCont * 100)}%` }}
                          className="h-full bg-[var(--color-amber)] transition-opacity duration-200 ease-[var(--ease-out)]"
                          title={`Kontribusi Portofolio: ${fitCont.toFixed(3)}`}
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
              <div className="rounded-[8px] border border-[var(--color-rule)] bg-[var(--color-paper)] p-3.5 flex items-start gap-2.5">
                <Info size={18} weight="regular" aria-hidden="true" className="text-[var(--color-muted)] shrink-0 mt-0.5" />
                <p className="caption-2 text-[var(--color-ink-2)]">
                  <strong>{evaluation.excluded.length} kreator dikeluarkan sebelum penilaian (BR-01):</strong>{" "}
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

