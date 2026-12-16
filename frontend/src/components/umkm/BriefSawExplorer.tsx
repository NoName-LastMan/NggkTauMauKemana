"use client";

import * as React from "react";
import {
  CheckCircle,
  Scales,
  SlidersHorizontal,
  Sparkle,
  Star,
  WarningCircle,
} from "@phosphor-icons/react";
import type { ApiPenawaranJasa } from "@/lib/api-client";
import { analyzeSawSensitivity, evaluateSaw } from "@/lib/saw/engine";
import {
  buildPlainWinnerSummary,
  buildProposalSawCriteria,
  mapProposalsToSawAlternatives,
} from "@/lib/saw/brief-saw-adapter";
import type { SmartPriority } from "@/lib/saw/smart-sort";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";
import { BentoCard } from "@/components/ui/BentoDashboardWidgets";
import { ScoreRing } from "@/components/saw/ScoreRing";
import { SawRadarComparison } from "@/components/saw/SawRadarComparison";
import { SawMatrixTable } from "@/components/saw/SawMatrixTable";

interface BriefSawExplorerProps {
  proposals: ApiPenawaranJasa[];
  anggaranMaks: number;
  tenggatHari: number;
  canAccept: boolean;
  busyOfferId: string | null;
  onAcceptOffer: (penawaranId: string) => void;
}

const PRESET_WEIGHTS: Record<
  SmartPriority,
  { label: string; weights: { harga: number; hari: number; rating: number } }
> = {
  seimbang: { label: "Paling Cocok (Seimbang)", weights: { harga: 35, hari: 25, rating: 40 } },
  hemat: { label: "Paling Hemat", weights: { harga: 65, hari: 15, rating: 20 } },
  cepat: { label: "Paling Cepat", weights: { harga: 20, hari: 60, rating: 20 } },
  kualitas: { label: "Rating Tertinggi", weights: { harga: 15, hari: 15, rating: 70 } },
};

export function BriefSawExplorer({
  proposals,
  anggaranMaks,
  tenggatHari,
  canAccept,
  busyOfferId,
  onAcceptOffer,
}: BriefSawExplorerProps) {
  const [priority, setPriority] = React.useState<SmartPriority>("seimbang");
  const [weights, setWeights] = React.useState(PRESET_WEIGHTS.seimbang.weights);
  const [showTransparent, setShowTransparent] = React.useState(false);

  const alternatives = React.useMemo(
    () => mapProposalsToSawAlternatives(proposals, anggaranMaks, tenggatHari),
    [proposals, anggaranMaks, tenggatHari]
  );

  const criteria = React.useMemo(() => buildProposalSawCriteria(weights), [weights]);

  const evaluation = React.useMemo(
    () => evaluateSaw(alternatives, criteria),
    [alternatives, criteria]
  );

  const sensitivity = React.useMemo(
    () => analyzeSawSensitivity(alternatives, criteria),
    [alternatives, criteria]
  );

  function selectPreset(next: SmartPriority) {
    setPriority(next);
    setWeights(PRESET_WEIGHTS[next].weights);
  }

  function applyTippingPoint() {
    if (!sensitivity.tippingPoint) return;
    const tw = sensitivity.tippingPoint.targetWeights;
    setWeights({
      harga: Math.round(tw.harga ?? weights.harga),
      hari: Math.round(tw.hari ?? weights.hari),
      rating: Math.round(tw.rating ?? weights.rating),
    });
  }

  if (proposals.length === 0) {
    return (
      <BentoCard className="p-6 text-center space-y-2">
        <p className="title-3 text-[var(--color-ink)]">Belum ada penawaran kreator masuk</p>
        <p className="body-6 text-[var(--color-muted)] max-w-lg mx-auto">
          Brief Anda sudah tayang di Bursa Brief Terbuka Kreator. Begitu kreator mengirim proposal,
          Anda bisa mengurutkan &amp; membandingkannya secara objektif dengan metode SAW di sini.
        </p>
      </BentoCard>
    );
  }

  return (
    <div className="space-y-5">
      {/* Mode Ringkas + Toggle Mode Transparan SAW */}
      <BentoCard className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-3.5">
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-accent)]">
              <Sparkle size={14} weight="fill" aria-hidden="true" />
              <span>Urutkan Pelamar Terbaik (Explainable SAW)</span>
            </div>
            <h2 className="title-2 text-[var(--color-ink)]">
              {proposals.length} Penawaran Kreator Masuk
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowTransparent((v) => !v)}
            className={cn(
              "btn btn--sm cursor-pointer shrink-0",
              showTransparent ? "btn--primary" : "btn--secondary"
            )}
          >
            <SlidersHorizontal size={15} weight="bold" aria-hidden="true" />
            <span>
              {showTransparent ? "Tutup Analisis Transparan SAW" : "Lihat Analisis Transparan SAW"}
            </span>
          </button>
        </div>

        {/* Preset Prioritas Ramah Awam */}
        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(PRESET_WEIGHTS) as SmartPriority[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => selectPreset(key)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors",
                priority === key
                  ? "bg-[var(--color-accent-subtle)] text-[var(--color-accent)] border-[var(--color-accent)]"
                  : "bg-[var(--color-paper-2)] text-[var(--color-ink-2)] border-[var(--color-rule)]"
              )}
            >
              {PRESET_WEIGHTS[key].label}
            </button>
          ))}
        </div>

        {/* Daftar Pelamar Terurut */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {evaluation.ranked.map((entry) => {
            const { offer, overBudget, overDeadline } = entry.alternative.meta;
            const scorePct = Math.round(entry.score * 100);
            const isTop = entry.rank === 1;
            const isAccepted = offer.status === "DITERIMA";
            const summary = buildPlainWinnerSummary(entry);

            return (
              <article
                key={offer.id}
                className={cn(
                  "rounded-2xl border p-4 flex flex-col justify-between gap-4 transition-colors",
                  isTop
                    ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)]/35"
                    : "border-[var(--color-rule)] bg-[var(--color-paper-2)]/60"
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-[var(--att-midnight)] text-white text-[11px] font-bold">
                          Peringkat #{entry.rank}
                        </span>
                        {isAccepted && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-success-subtle)] text-[var(--color-success)] text-[11px] font-bold">
                            Terpilih
                          </span>
                        )}
                      </div>
                      <h3 className="title-3 text-[var(--color-ink)] truncate">
                        {offer.kreator?.namaStudio || "Studio Kreator"}
                      </h3>
                      <p className="caption-4 text-[var(--color-muted)] inline-flex items-center gap-1.5">
                        <Star size={13} weight="fill" className="text-amber-500" />
                        <span className="font-bold text-[var(--color-ink)] num">
                          {(offer.kreator?.ratingHistori ?? 4.5).toFixed(1)}
                        </span>
                        {offer.kreator?.lokasi?.nama && (
                          <span>&bull; {offer.kreator.lokasi.nama}</span>
                        )}
                      </p>
                    </div>

                    <ScoreRing percent={scorePct} highlight={isTop} size={56} />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-[var(--color-paper-elevated)] border border-[var(--color-rule)] p-2.5">
                      <p className="text-[var(--color-muted)]">Harga Tawaran</p>
                      <p className="font-extrabold text-[var(--color-ink)] num mt-0.5">
                        {formatRupiah(offer.hargaTawaran)}
                      </p>
                    </div>
                    <div className="rounded-lg bg-[var(--color-paper-elevated)] border border-[var(--color-rule)] p-2.5">
                      <p className="text-[var(--color-muted)]">Estimasi Pengerjaan</p>
                      <p className="font-bold text-[var(--color-ink)] num mt-0.5">
                        {offer.estimasiHari} hari kerja
                      </p>
                    </div>
                  </div>

                  {(overBudget || overDeadline) && (
                    <div className="flex flex-wrap gap-1.5">
                      {overBudget && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--color-amber-subtle)] text-[var(--color-amber)] text-[11px] font-semibold">
                          <WarningCircle size={12} weight="fill" />
                          Di atas anggaran maks
                        </span>
                      )}
                      {overDeadline && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--color-amber-subtle)] text-[var(--color-amber)] text-[11px] font-semibold">
                          <WarningCircle size={12} weight="fill" />
                          Melebihi tenggat brief
                        </span>
                      )}
                    </div>
                  )}

                  <p className="body-6 text-[var(--color-ink-2)]">{offer.pesanProposal}</p>

                  <p className="caption-4 text-[var(--color-accent)] font-semibold bg-[var(--color-paper-elevated)] px-3 py-2 rounded-lg border border-[var(--color-rule)]">
                    {summary}
                  </p>
                </div>

                {canAccept && offer.status === "MENUNGGU" && (
                  <div className="pt-2 border-t border-[var(--color-rule)]">
                    <button
                      type="button"
                      disabled={busyOfferId === offer.id}
                      onClick={() => onAcceptOffer(offer.id)}
                      className="btn btn--primary btn--sm w-full justify-center cursor-pointer"
                    >
                      <CheckCircle size={15} weight="fill" aria-hidden="true" />
                      <span>
                        {busyOfferId === offer.id
                          ? "Memproses..."
                          : "Pilih & Terima Penawaran Ini"}
                      </span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </BentoCard>

      {/* Mode Analisis Transparan SAW: Slider Sensitivitas, Tipping Point, Radar Duel, & Matriks */}
      {showTransparent && (
        <div className="space-y-5">
          <BentoCard className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-3">
              <div className="flex items-center gap-2">
                <Scales size={18} weight="duotone" className="text-[var(--color-accent)]" />
                <h3 className="title-2 text-[var(--color-ink)]">
                  Simulasi Bobot &amp; Uji Sensitivitas (±15%)
                </h3>
              </div>
              <span
                className={cn(
                  "px-2.5 py-1 rounded-full text-xs font-bold num",
                  sensitivity.status === "STABIL"
                    ? "bg-[var(--color-success-subtle)] text-[var(--color-success)]"
                    : "bg-[var(--color-amber-subtle)] text-[var(--color-amber)]"
                )}
              >
                Ketahanan #1: {sensitivity.stabilityPercent}% ({sensitivity.status})
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(
                [
                  { id: "harga", label: "Bobot Harga Tawaran (Biaya)" },
                  { id: "hari", label: "Bobot Estimasi Hari (Biaya)" },
                  { id: "rating", label: "Bobot Rating Kreator (Manfaat)" },
                ] as const
              ).map((c) => (
                <div key={c.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor={`saw-w-${c.id}`} className="font-semibold text-[var(--color-ink)]">
                      {c.label}
                    </label>
                    <span className="font-mono font-bold text-[var(--color-accent)] num">
                      {weights[c.id]}
                    </span>
                  </div>
                  <input
                    id={`saw-w-${c.id}`}
                    type="range"
                    min={5}
                    max={80}
                    step={5}
                    value={weights[c.id]}
                    onChange={(e) =>
                      setWeights((prev) => ({ ...prev, [c.id]: Number(e.target.value) }))
                    }
                    className="w-full accent-[var(--color-accent)] cursor-pointer"
                  />
                </div>
              ))}
            </div>

            {sensitivity.tippingPoint && (
              <div className="rounded-xl border border-[var(--color-accent)]/30 bg-[var(--color-accent-subtle)]/50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-[var(--color-ink)]">
                  <strong>Titik Balik (Tipping Point):</strong> Jika bobot{" "}
                  <strong>{sensitivity.tippingPoint.criterionLabel}</strong> berubah dari{" "}
                  {sensitivity.tippingPoint.fromPercent}% ke {sensitivity.tippingPoint.toPercent}%,
                  peringkat #1 bergeser ke{" "}
                  <strong>{sensitivity.tippingPoint.newWinnerName}</strong>.
                </p>
                <button
                  type="button"
                  onClick={applyTippingPoint}
                  className="btn btn--secondary btn--sm shrink-0 cursor-pointer"
                >
                  Uji Titik Balik
                </button>
              </div>
            )}
          </BentoCard>

          {evaluation.ranked.length >= 2 && (
            <SawRadarComparison
              ranked={evaluation.ranked}
              criteria={criteria}
              actionLabel="Pilih Kandidat Ini"
              onSelectCandidate={
                canAccept
                  ? (cand) => onAcceptOffer(cand.alternative.meta.offer.id)
                  : undefined
              }
            />
          )}

          <SawMatrixTable evaluation={evaluation} />
        </div>
      )}
    </div>
  );
}
