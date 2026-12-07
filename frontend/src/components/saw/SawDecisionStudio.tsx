"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CheckCircle,
  CaretDown,
  Info,
  SlidersHorizontal,
  ArrowCounterClockwise,
  WarningCircle,
  Scales,
  FileText,
  WhatsappLogo,
  Copy,
  Printer,
  ArrowsLeftRight,
  ListNumbers,
  Table,
} from "@phosphor-icons/react";
import {
  analyzeSawSensitivity,
  evaluateSaw,
  type SawAlternative,
  type SawCriterion,
  type SawRankedAlternative,
} from "@/lib/saw/engine";
import {
  buildAgreementWhatsAppHref,
  buildCreatorAgreementWhatsApp,
} from "@/lib/saw/agreement";
import { Button } from "@/components/ui/Button";
import { DialogModal } from "@/components/ui/DialogModal";
import { Field } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/StateViews";
import { TactileSlider } from "@/components/ui/TactileSlider";
import { SawRadarComparison } from "@/components/saw/SawRadarComparison";
import { SawMatrixTable } from "@/components/saw/SawMatrixTable";
import { ScoreRing } from "@/components/saw/ScoreRing";
import { clientApiFetch } from "@/lib/client-api";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";

export interface SawAgreementContext {
  umkmNama: string;
  briefJudul: string;
  briefDeskripsi: string;
  tenggatHari: number;
  anggaranMaks: number;
}

export interface CandidateContactInfo {
  kontak: string;
  tarifLabel: string;
  estimasiLabel: string;
  lokasi: string;
}

export interface SawStudioProps {
  masalahJudul: string;
  jenis: "KREATOR" | "SUPPLIER";
  referensiId?: string;
  alternatives: SawAlternative<Record<string, string | number>>[];
  initialCriteria: SawCriterion[];
  presets?: Array<{ label: string; weights: Record<string, number> }>;
  agreementContext?: SawAgreementContext;
  candidateContacts?: Record<string, CandidateContactInfo>;
  candidateImages?: Record<string, string>;
  hasExplicitFit?: boolean;
  calibratedWeights?: Record<string, number> | null;
  readOnlyReason?: string;
  returnPath: string;
}

const emptyFitSubscribe = () => () => {};

export function SawDecisionStudio({
  masalahJudul,
  jenis,
  referensiId,
  alternatives,
  initialCriteria,
  presets = [],
  agreementContext,
  candidateContacts,
  candidateImages,
  hasExplicitFit = false,
  calibratedWeights = null,
  readOnlyReason,
  returnPath,
}: SawStudioProps) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const [studioView, setStudioView] = React.useState<"peringkat" | "radar" | "matriks">("peringkat");

  // Pulihkan skor kecocokan portofolio yang tersimpan saat brief dibuka ulang dari Dashboard/Riwayat
  const storedFitRaw = React.useSyncExternalStore(
    emptyFitSubscribe,
    () => {
      if (jenis !== "KREATOR" || !referensiId || hasExplicitFit) return "";
      try {
        return window.localStorage.getItem(`plp_fit_${referensiId}`) || "";
      } catch {
        return "";
      }
    },
    () => ""
  );

  const effectiveAlternatives = React.useMemo(() => {
    if (!storedFitRaw) return alternatives;
    try {
      const savedMap = JSON.parse(storedFitRaw) as Record<string, number>;
      return alternatives.map((alt) => {
        const savedScore = Number(savedMap[alt.id]);
        if (Number.isFinite(savedScore) && savedScore >= 1 && savedScore <= 5) {
          return {
            ...alt,
            values: { ...alt.values, kesesuaian: savedScore },
          };
        }
        return alt;
      });
    } catch {
      return alternatives;
    }
  }, [alternatives, storedFitRaw]);
  const [weights, setWeights] = React.useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const c of initialCriteria) {
      map[c.id] =
        calibratedWeights && typeof calibratedWeights[c.id] === "number"
          ? calibratedWeights[c.id]
          : Math.round(c.weight * 100);
    }
    return map;
  });
  const [activePresetLabel, setActivePresetLabel] = React.useState<string>(
    calibratedWeights ? "Kalibrasi Audit" : "Seimbang"
  );
  const [savedWeightsBeforeTip, setSavedWeightsBeforeTip] = React.useState<Record<string, number> | null>(null);

  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const [modalCandidate, setModalCandidate] =
    React.useState<SawRankedAlternative<Record<string, string | number>> | null>(null);
  const [committedCandidate, setCommittedCandidate] =
    React.useState<SawRankedAlternative<Record<string, string | number>> | null>(null);
  const [agreementCandidate, setAgreementCandidate] =
    React.useState<SawRankedAlternative<Record<string, string | number>> | null>(null);
  const [batasRevisi, setBatasRevisi] = React.useState("2x revisi minor");
  const [skemaPembayaran, setSkemaPembayaran] = React.useState("DP 50% awal, 50% setelah file final");
  const [copiedBrief, setCopiedBrief] = React.useState(false);
  const copyBriefTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const [alasan, setAlasan] = React.useState("");
  const [alasanError, setAlasanError] = React.useState<string | undefined>();
  const [saving, setSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = React.useState<string | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyBriefTimerRef.current) clearTimeout(copyBriefTimerRef.current);
      if (typeof document !== "undefined" && document.body.dataset.printTarget === "sheet") {
        delete document.body.dataset.printTarget;
      }
    };
  }, []);

  const liveCriteria: SawCriterion[] = React.useMemo(
    () =>
      initialCriteria.map((c) => ({
        ...c,
        weight: weights[c.id] ?? 0,
      })),
    [initialCriteria, weights]
  );

  const baselineEval = React.useMemo(
    () => evaluateSaw(effectiveAlternatives, initialCriteria),
    [effectiveAlternatives, initialCriteria]
  );

  const evaluation = React.useMemo(
    () => evaluateSaw(effectiveAlternatives, liveCriteria),
    [effectiveAlternatives, liveCriteria]
  );

  const sensitivity = React.useMemo(
    () => analyzeSawSensitivity(effectiveAlternatives, liveCriteria),
    [effectiveAlternatives, liveCriteria]
  );

  const topCandidate = evaluation.ranked[0] ?? null;
  const runnerUp = evaluation.ranked[1] ?? null;
  const baselineTopId = baselineEval.ranked[0]?.alternative.id;
  const rankChanged =
    Boolean(topCandidate && baselineTopId) && topCandidate?.alternative.id !== baselineTopId;

  // Head-to-head winner insight comparing #1 vs #2 in plain Indonesian
  const headToHead = React.useMemo(() => {
    if (!topCandidate || !runnerUp) return null;
    const scoreGap = topCandidate.score - runnerUp.score;
    let driverLabel = "";
    let driverAdvantage = -Infinity;
    for (const b1 of topCandidate.breakdown) {
      const b2 = runnerUp.breakdown.find((x) => x.criterionId === b1.criterionId);
      const diff = b1.contribution - (b2?.contribution ?? 0);
      if (diff > driverAdvantage) {
        driverAdvantage = diff;
        driverLabel = b1.label;
      }
    }
    return {
      scoreGap,
      driverLabel,
      driverAdvantage,
      tight: scoreGap < 0.035,
    };
  }, [topCandidate, runnerUp]);

  function formatCriterionValue(val: number, unit?: string): string {
    if (unit === "Rp") return formatRupiah(val);
    if (unit === "hari") return `${val} hari`;
    return Number.isInteger(val) ? String(val) : val.toFixed(1);
  }

  function resetWeights() {
    const map: Record<string, number> = {};
    for (const c of initialCriteria) map[c.id] = Math.round(c.weight * 100);
    setWeights(map);
    setSavedWeightsBeforeTip(null);
    setActivePresetLabel("Seimbang");
  }

  function handleTryTippingPoint() {
    if (!sensitivity.tippingPoint) return;
    setSavedWeightsBeforeTip({ ...weights });
    setActivePresetLabel("Titik Balik");
    setWeights({ ...sensitivity.tippingPoint.targetWeights });
  }

  function handleRestoreBeforeTip() {
    if (!savedWeightsBeforeTip) return;
    setWeights(savedWeightsBeforeTip);
    setSavedWeightsBeforeTip(null);
    setActivePresetLabel("Kustom");
  }

  const activeAgreementMessage = React.useMemo(() => {
    if (!agreementCandidate || !agreementContext) return "";
    const contactInfo = candidateContacts?.[agreementCandidate.alternative.id];
    return buildCreatorAgreementWhatsApp({
      umkmNama: agreementContext.umkmNama,
      kreatorNama: agreementCandidate.alternative.name,
      briefJudul: agreementContext.briefJudul,
      briefDeskripsi: agreementContext.briefDeskripsi,
      tenggatHari: agreementContext.tenggatHari,
      anggaranMaks: agreementContext.anggaranMaks,
      tarifMulaiLabel:
        contactInfo?.tarifLabel ||
        String(agreementCandidate.alternative.meta.Tarif ?? "-"),
      sawRank: agreementCandidate.rank,
      sawScore: agreementCandidate.score,
      batasRevisi: batasRevisi.trim() || "2x revisi minor",
      skemaPembayaran: skemaPembayaran.trim() || "Sesuai kesepakatan langsung",
    });
  }, [agreementCandidate, agreementContext, candidateContacts, batasRevisi, skemaPembayaran]);

  async function handleCopyBrief() {
    if (!activeAgreementMessage) return;
    try {
      await navigator.clipboard.writeText(activeAgreementMessage);
      setCopiedBrief(true);
      if (copyBriefTimerRef.current) clearTimeout(copyBriefTimerRef.current);
      copyBriefTimerRef.current = setTimeout(() => setCopiedBrief(false), 2500);
    } catch {
      // ignore clipboard denial
    }
  }

  function handlePrintAgreement() {
    if (typeof window === "undefined") return;
    document.body.dataset.printTarget = "sheet";
    const cleanup = () => {
      delete document.body.dataset.printTarget;
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
  }

  async function handleCommitDecision(e: React.FormEvent) {
    e.preventDefault();
    if (!modalCandidate || !topCandidate) return;

    const isDifferentFromTop = modalCandidate.alternative.id !== topCandidate.alternative.id;
    if (isDifferentFromTop && alasan.trim().length < 10) {
      setAlasanError(
        "Karena pilihan berbeda dari rekomendasi teratas, tulis alasan minimal 10 karakter agar terdokumentasi."
      );
      return;
    }

    setAlasanError(undefined);
    setSaveError(null);
    setSaving(true);

    try {
      const normalizedWeightsMap: Record<string, number> = {};
      for (const c of evaluation.normalizedCriteria) {
        normalizedWeightsMap[c.label] = Number(c.normalizedWeight.toFixed(4));
      }

      const peringkatPayload = evaluation.ranked.map((r) => ({
        id: r.alternative.id,
        nama: r.alternative.name,
        peringkat: r.rank,
        skor: Number(r.score.toFixed(4)),
        kontribusi: r.breakdown.map((b) => ({
          kriteria: b.label,
          nilaiAsli: b.rawValue,
          normalisasi: Number(b.normalizedValue.toFixed(4)),
          kontribusi: Number(b.contribution.toFixed(4)),
        })),
      }));

      await clientApiFetch(
        "/api/saw/commit",
        {
          method: "POST",
          body: JSON.stringify({
            jenis,
            judul: masalahJudul,
            referensiId,
            alternatifTerpilihId: modalCandidate.alternative.id,
            peringkatTeratasId: topCandidate.alternative.id,
            pilihanAkhir: modalCandidate.alternative.name,
            rekomendasiSistem: topCandidate.alternative.name,
            alasan: isDifferentFromTop
              ? alasan.trim()
              : alasan.trim() || "Mengikuti rekomendasi peringkat teratas mesin SAW.",
            bobotDipakai: normalizedWeightsMap,
            ringkasanMasukan: {
              kandidatLolos: evaluation.ranked.length,
              kandidatGugur: evaluation.excluded.length,
              catatanGugur: evaluation.excluded
                .map((x) => `${x.name}: ${x.ineligibleReason}`)
                .join("; "),
            },
            peringkatJson: peringkatPayload,
          }),
        },
        "Keputusan belum tersimpan."
      );

      setCommittedCandidate(modalCandidate);
      setModalCandidate(null);
      setAlasan("");
      setSavedSuccess(
        `Keputusan "${modalCandidate.alternative.name}" telah dicatat ke riwayat keputusan.`
      );
      router.refresh();
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Gangguan jaringan saat menyimpan keputusan."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {calibratedWeights && (
        <div
          role="status"
          className="rounded-[var(--radius-card)] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] p-4 flex items-start gap-2.5 text-[var(--color-ink)] body-6"
        >
          <SlidersHorizontal
            size={18}
            weight="fill"
            aria-hidden="true"
            className="text-[var(--color-accent)] shrink-0 mt-0.5"
          />
          <span>
            Bobot kalibrasi dari <strong>Audit Decision Health</strong> telah diterapkan otomatis ke
            slider. Anda tetap memegang kendali penuh untuk mengubah prioritas atau menekan Reset.
          </span>
        </div>
      )}

      {readOnlyReason && (
        <div
          role="status"
          className="rounded-[var(--radius-card)] border border-[var(--color-amber)] bg-[var(--color-amber-subtle)] p-4 flex items-start gap-2.5 text-[var(--color-ink)] body-6"
        >
          <Info size={18} weight="regular" aria-hidden="true" className="text-[var(--color-amber)] shrink-0 mt-0.5" />
          <span>{readOnlyReason}</span>
        </div>
      )}

      {savedSuccess && (
        <div
          role="status"
          className="rounded-[var(--radius-card)] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-[var(--color-ink)] body-4">
            <CheckCircle
              size={20}
              weight="fill"
              aria-hidden="true"
              className="text-[var(--color-accent)] shrink-0"
            />
            <span>{savedSuccess}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {jenis === "KREATOR" && agreementContext && committedCandidate && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setAgreementCandidate(committedCandidate)}
              >
                <FileText size={15} weight="regular" aria-hidden="true" />
                <span>Buka Brief WA &amp; MoU</span>
              </Button>
            )}
            <Button href="/umkm/riwayat" variant="secondary" size="sm">
              Lihat Riwayat Keputusan
            </Button>
          </div>
        </div>
      )}

      {/* Mandatory Filter Exclusion Transparency Banner */}
      {evaluation.excluded.length > 0 && (
        <details className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4">
          <summary className="flex items-center justify-between gap-3 cursor-pointer list-none min-h-[36px] body-4 text-[var(--color-ink)]">
            <span className="inline-flex items-center gap-2">
              <Info size={18} weight="regular" aria-hidden="true" className="text-[var(--color-amber)] shrink-0" />
              <span>
                {evaluation.excluded.length} kandidat disaring keluar sebelum penilaian karena
                belum memenuhi syarat wajib
              </span>
            </span>
            <span className="caption-4 underline">Lihat detail</span>
          </summary>
          <ul className="mt-3 pt-3 border-t border-[var(--color-rule)] space-y-1.5 body-6 text-[var(--color-ink-2)]">
            {evaluation.excluded.map((ex) => (
              <li key={ex.id}>
                <strong>{ex.name}:</strong>{" "}
                {ex.ineligibleReason ?? "Tidak memenuhi syarat wajib kategori atau kapasitas."}
              </li>
            ))}
          </ul>
        </details>
      )}

      {evaluation.ranked.length === 0 ? (
        <EmptyState
          title="Belum ada kandidat yang lolos syarat wajib"
          description="Seluruh kandidat saat ini tidak memenuhi syarat kategori atau ketersediaan waktu. Ubah batas tenggat atau tambahkan alternatif baru."
          action={
            <Button href={returnPath} variant="primary">
              Kembali dan Sesuaikan Syarat
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Sticky Sensitivity Analysis Panel */}
          <aside className="lg:col-span-4 lg:sticky lg:top-8 surface-elevated p-5 space-y-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--color-rule)]">
              <div className="flex items-center gap-2">
                <SlidersHorizontal
                  size={18}
                  weight="regular"
                  aria-hidden="true"
                  className="text-[var(--color-accent)]"
                />
                <h2 className="title-2 text-[var(--color-ink)]">Prioritas Pilihan Anda</h2>
              </div>
              <button
                type="button"
                onClick={resetWeights}
                className="btn btn--quiet btn--sm hit-target"
                aria-label="Atur ulang bobot ke awal"
              >
                <ArrowCounterClockwise size={15} weight="regular" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
            <p className="caption-2">
              Geser sesuai kebutuhan usaha Anda saat ini. Persentase kecocokan di samping langsung
              menyesuaikan.
            </p>

            {presets.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {presets.map((preset) => {
                  const active = activePresetLabel === preset.label;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setSavedWeightsBeforeTip(null);
                        setWeights(preset.weights);
                        setActivePresetLabel(preset.label);
                      }}
                      className={cn(
                        "relative min-h-[34px] px-3 rounded-[var(--radius-pill)] border caption-4 cursor-pointer transition-colors",
                        active
                          ? "border-[var(--color-accent)] text-[var(--color-accent-ink)]"
                          : "border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="studio-preset-pill"
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { duration: 0.25, ease: [0.22, 1, 0.36, 1] }
                          }
                          className="absolute inset-0 rounded-[var(--radius-pill)] bg-[var(--color-accent)]"
                        />
                      )}
                      <span className="relative z-10">{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="space-y-4">
              {evaluation.normalizedCriteria.map((c) => (
                <TactileSlider
                  key={c.id}
                  id={`saw-weight-${c.id}`}
                  label={
                    <>
                      {c.label}{" "}
                      <span className="caption-4 font-normal">
                        ({c.direction === "cost" ? "Makin kecil makin baik" : "Makin besar makin baik"})
                      </span>
                    </>
                  }
                  min={0}
                  max={100}
                  value={weights[c.id] ?? 0}
                  readout={`${(c.normalizedWeight * 100).toFixed(0)}%`}
                  helperText={c.plainDescription}
                  onChange={(val) => {
                    setSavedWeightsBeforeTip(null);
                    setActivePresetLabel("Kustom");
                    setWeights((prev) => ({ ...prev, [c.id]: val }));
                  }}
                />
              ))}
            </div>

            <div className="p-3.5 rounded-[8px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] space-y-1">
              <div className="flex items-center justify-between caption-4">
                <span>Total input bobot</span>
                <span className="font-mono num text-[var(--color-ink)]">
                  {evaluation.rawWeightSum}
                </span>
              </div>
              <p className="caption-4">
                {evaluation.weightsAutoNormalized
                  ? "Total bobot otomatis dinormalkan proporsional ke 100%."
                  : "Proporsi bobot sudah tepat 100%."}
              </p>
              {rankChanged && topCandidate && (
                <p className="caption-4 text-[var(--color-amber)] font-semibold pt-1">
                  Peringkat teratas bergeser ke {topCandidate.alternative.name} setelah bobot
                  diubah.
                </p>
              )}
            </div>
          </aside>

          {/* Right: Head-to-Head Diff + Ranked Candidates */}
          <div className="lg:col-span-8 space-y-4">
            {/* UI Innovation: Head-to-Head #1 vs #2 Diff + SAW Robustness Meter & Tipping Point */}
            {headToHead && topCandidate && runnerUp && (
              <div className="rounded-[var(--radius-card)] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <Scales
                    size={18}
                    weight="fill"
                    aria-hidden="true"
                    className="text-[var(--color-accent)] shrink-0 mt-0.5"
                  />
                  <div className="space-y-1">
                    <p className="body-4 text-[var(--color-ink)]">
                      Mengapa {topCandidate.alternative.name} paling cocok saat ini?
                    </p>
                    <p className="body-6 text-[var(--color-ink-2)]">
                      Unggul{" "}
                      <strong className="font-mono num text-[var(--color-ink)]">
                        +{Math.max(1, Math.round(headToHead.scoreGap * 100))}%
                      </strong>{" "}
                      dari pilihan kedua (<strong>{runnerUp.alternative.name}</strong>) karena lebih
                      kuat pada <strong>{headToHead.driverLabel}</strong>.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-[var(--color-rule)]">
                  <div className="flex flex-wrap items-center gap-2 caption-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--surface-elevated)] font-mono num text-[var(--color-ink)]">
                      <Scales
                        size={14}
                        weight="regular"
                        aria-hidden="true"
                        className="text-[var(--color-accent)]"
                      />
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
                        Titik balik: jika <strong>{sensitivity.tippingPoint.criterionLabel}</strong>{" "}
                        dinaikkan ke{" "}
                        <strong className="font-mono num">{sensitivity.tippingPoint.toPercent}%</strong>
                        , peringkat #1 berpindah ke{" "}
                        <strong>{sensitivity.tippingPoint.newWinnerName}</strong>.
                      </span>
                    ) : (
                      <span className="text-[var(--color-ink-2)]">
                        Keunggulan dominan pada semua skenario uji bobot (±15%).
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {savedWeightsBeforeTip && (
                      <Button
                        type="button"
                        variant="quiet"
                        size="sm"
                        onClick={handleRestoreBeforeTip}
                      >
                        Kembalikan Bobot
                      </Button>
                    )}
                    {sensitivity.tippingPoint && (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={handleTryTippingPoint}
                      >
                        Uji Titik Balik
                      </Button>
                    )}
                  </div>
                </div>

                {/* Visual Stability Bar (GPU scaleX) */}
                <div className="h-2 w-full rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ scaleX: Math.max(0.08, sensitivity.stabilityPercent / 100) }}
                    transition={{
                      duration: prefersReduced ? 0 : 0.32,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ transformOrigin: "left" }}
                    className={cn(
                      "h-full w-full rounded-full",
                      sensitivity.status === "STABIL"
                        ? "bg-[var(--color-success)]"
                        : sensitivity.status === "CUKUP_STABIL"
                        ? "bg-[var(--color-accent)]"
                        : "bg-[var(--color-amber)]"
                    )}
                  />
                </div>
              </div>
            )}

            {/* Studio View Switcher: Ranking Cards | Radar Duel | Full SAW Matrix */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Mode tampilan analisis SAW"
                className="inline-flex p-1 rounded-[var(--radius-input)] bg-[var(--color-paper-2)] border border-[var(--color-rule)]"
              >
                {(
                  [
                    { id: "peringkat", label: `Peringkat (${evaluation.ranked.length})`, icon: ListNumbers },
                    { id: "radar", label: "Duel Radar", icon: ArrowsLeftRight },
                    { id: "matriks", label: "Matriks SAW Lengkap", icon: Table },
                  ] as const
                ).map((t) => {
                  const selected = studioView === t.id;
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setStudioView(t.id)}
                      className={cn(
                        "relative inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-[8px] body-5 cursor-pointer transition-colors",
                        selected
                          ? "text-[var(--color-ink)] font-bold"
                          : "text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                      )}
                    >
                      {selected && (
                        <motion.span
                          layoutId={prefersReduced ? undefined : "saw-studio-view-pill"}
                          transition={{ duration: prefersReduced ? 0 : 0.24, ease: [0.2, 0.8, 0.2, 1] }}
                          className="absolute inset-0 rounded-[8px] bg-attitude-pill"
                        />
                      )}
                      <Icon size={15} weight={selected ? "fill" : "regular"} aria-hidden="true" className="relative z-10" />
                      <span className="relative z-10">{t.label}</span>
                    </button>
                  );
                })}
              </div>
              <span className="caption-4">
                Bandingkan visual radar atau cek rumus matriks X, R, dan V secara langsung
              </span>
            </div>

            {studioView === "radar" ? (
              <SawRadarComparison
                ranked={evaluation.ranked}
                criteria={liveCriteria}
                onSelectCandidate={
                  readOnlyReason
                    ? undefined
                    : (cand) => {
                        setModalCandidate(cand);
                        setAlasan("");
                        setAlasanError(undefined);
                        setSaveError(null);
                      }
                }
              />
            ) : studioView === "matriks" ? (
              <SawMatrixTable evaluation={evaluation} />
            ) : (
            <div className="space-y-4">
              {evaluation.ranked.map((row) => {
                const isTop = row.rank === 1;
                const isExpanded = expandedId === row.alternative.id;
                const thumbSrc = candidateImages?.[row.alternative.id];
                const segmentColors = [
                  "var(--color-accent)",
                  "var(--color-success)",
                  "var(--color-amber)",
                  "var(--color-muted)",
                ];

                return (
                  <motion.article
                    layout={prefersReduced ? false : "position"}
                    key={row.alternative.id}
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 34 }
                    }
                    className={cn(
                      "rounded-[var(--radius-card)] border bg-[var(--color-paper-elevated)] p-5 space-y-4 transition-colors",
                      isTop
                        ? "border-[var(--color-accent)] shadow-[var(--shadow-card)]"
                        : "border-[var(--color-rule)]"
                    )}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        {thumbSrc ? (
                          <div className="relative h-14 w-16 shrink-0 rounded-[8px] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
                            <Image
                              src={thumbSrc}
                              alt={`Portofolio ${row.alternative.name}`}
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
                              "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono text-[var(--text-sm)] font-semibold num",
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
                            <h3 className="title-1 text-[var(--color-ink)]">
                              {row.alternative.name}
                            </h3>
                            {isTop && (
                              <span className="px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4">
                                Rekomendasi Teratas
                              </span>
                            )}
                          </div>
                          <p className="caption-2">
                            {Object.entries(row.alternative.meta)
                              .map(([k, v]) => `${k}: ${v}`)
                              .join(" / ")}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 shrink-0">
                        <div className="flex items-center gap-2.5">
                          <ScoreRing percent={Math.round(row.score * 100)} highlight={isTop} size={50} />
                          <div className="text-left sm:text-right">
                            <span className="body-4 font-mono text-[var(--color-ink)] num block">
                              {Math.round(row.score * 100)}% Cocok
                            </span>
                            <span className="caption-4 font-mono num">
                              SAW {row.score.toFixed(4)}
                            </span>
                          </div>
                        </div>

                        {jenis === "KREATOR" && agreementContext && (
                          <Button
                            type="button"
                            variant="quiet"
                            size="sm"
                            className="border border-[var(--color-rule)]"
                            onClick={() => setAgreementCandidate(row)}
                          >
                            <FileText size={15} weight="regular" aria-hidden="true" />
                            <span>Brief &amp; MoU</span>
                          </Button>
                        )}

                        <Button
                          variant={isTop ? "primary" : "secondary"}
                          size="md"
                          disabled={Boolean(readOnlyReason)}
                          onClick={() => {
                            if (readOnlyReason) return;
                            setModalCandidate(row);
                            setAlasan("");
                            setAlasanError(undefined);
                            setSaveError(null);
                          }}
                        >
                          {readOnlyReason ? "Pilihan Terkunci" : "Tetapkan Pilihan"}
                        </Button>
                      </div>
                    </div>

                    {/* Stacked Contribution Bar */}
                    <div className="space-y-2">
                      <div className="h-3 w-full rounded-full bg-[var(--color-paper-2)] overflow-hidden flex">
                        {row.breakdown.map((item, idx) => (
                          <div
                            key={item.criterionId}
                            style={{
                              width: `${Math.max(0, item.contribution * 100)}%`,
                              backgroundColor: segmentColors[idx % segmentColors.length],
                            }}
                            className="h-full transition-opacity duration-300 ease-[var(--ease-out)]"
                            title={`${item.label}: +${item.contribution.toFixed(4)}`}
                          />
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-x-4 gap-y-1 caption-4 num">
                          {row.breakdown.map((b, idx) => {
                            const crit = initialCriteria.find((c) => c.id === b.criterionId);
                            return (
                              <span key={b.criterionId} className="inline-flex items-center gap-1.5">
                                <span
                                  className="h-2 w-2 rounded-full shrink-0"
                                  style={{ backgroundColor: segmentColors[idx % segmentColors.length] }}
                                />
                                <span>
                                  {b.label}:{" "}
                                  <strong className="text-[var(--color-ink)]">
                                    {formatCriterionValue(b.rawValue, crit?.unit)}
                                  </strong>{" "}
                                  (+{Math.round(b.contribution * 100)} poin)
                                </span>
                              </span>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId((prev) =>
                              prev === row.alternative.id ? null : row.alternative.id
                            )
                          }
                          aria-expanded={isExpanded}
                          className="inline-flex items-center gap-1 min-h-[36px] hit-target caption-4 text-[var(--color-accent)] hover:underline cursor-pointer"
                        >
                          <span>
                            {isExpanded ? "Tutup rincian rumus" : "Lihat rumus & rincian SAW"}
                          </span>
                          <CaretDown
                            size={14}
                            weight="regular"
                            aria-hidden="true"
                            className={cn(
                              "motion-safe:transition-transform motion-safe:duration-[var(--dur-short)] motion-safe:ease-[var(--ease-out)]",
                              isExpanded && "rotate-180"
                            )}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Smooth Animated Normalization Drawer */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, y: prefersReduced ? 0 : -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: prefersReduced ? 0 : -4 }}
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                          }
                        >
                          <div className="pt-3 border-t border-[var(--color-rule)] overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                              <thead>
                                <tr className="border-b border-[var(--color-rule)] caption-4">
                                  <th className="py-2 pr-4 font-medium">Kriteria</th>
                                  <th className="py-2 pr-4 font-medium">Sifat</th>
                                  <th className="py-2 pr-4 font-medium">Nilai Awal</th>
                                  <th className="py-2 pr-4 font-medium">Normalisasi</th>
                                  <th className="py-2 pr-4 font-medium">Bobot</th>
                                  <th className="py-2 font-medium text-right">Kontribusi</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[var(--color-rule)] body-6">
                                {row.breakdown.map((b) => {
                                  const crit = initialCriteria.find((c) => c.id === b.criterionId);
                                  return (
                                    <tr key={b.criterionId}>
                                      <td className="py-2.5 pr-4 font-medium text-[var(--color-ink)]">
                                        {b.label}
                                      </td>
                                      <td className="py-2.5 pr-4 caption-4">
                                        {b.direction === "cost"
                                          ? "Cost (min/x)"
                                          : "Benefit (x/max)"}
                                      </td>
                                      <td className="py-2.5 pr-4 font-mono num">
                                        {formatCriterionValue(b.rawValue, crit?.unit)}
                                      </td>
                                      <td className="py-2.5 pr-4 font-mono num text-[var(--color-ink-2)]">
                                        {b.formulaText}
                                      </td>
                                      <td className="py-2.5 pr-4 font-mono num">
                                        {b.normalizedWeight.toFixed(2)}
                                      </td>
                                      <td className="py-2.5 font-mono num text-right font-semibold text-[var(--color-ink)]">
                                        {b.contribution.toFixed(4)}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.article>
                );
              })}
            </div>
            )}
          </div>
        </div>
      )}

      {/* Commit Final Decision Modal */}
      <DialogModal
        open={Boolean(modalCandidate)}
        onClose={() => setModalCandidate(null)}
        title="Konfirmasi Penetapan Keputusan"
        description={
          modalCandidate
            ? `Anda menetapkan "${modalCandidate.alternative.name}" (Peringkat #${modalCandidate.rank}, Skor ${modalCandidate.score.toFixed(4)}).`
            : undefined
        }
      >
        {modalCandidate && topCandidate && (
          <form onSubmit={handleCommitDecision} className="space-y-4">
            {modalCandidate.alternative.id !== topCandidate.alternative.id ? (
              <div className="p-3.5 rounded-[8px] border border-[var(--color-amber)] bg-[var(--color-amber-subtle)] body-6 text-[var(--color-ink)]">
                <strong>Catatan Penyesuaian Pemilik:</strong> Pilihan Anda berbeda dari rekomendasi
                teratas sistem (<strong>{topCandidate.alternative.name}</strong>). Sertakan alasan
                singkat agar riwayat keputusan tetap mudah dievaluasi.
              </div>
            ) : (
              <p className="body-6 text-[var(--color-ink-2)]">
                Pilihan ini selaras dengan rekomendasi peringkat teratas mesin SAW. Anda boleh
                menambahkan catatan opsional untuk arsip usaha.
              </p>
            )}

            <Field
              id="alasan-keputusan"
              label="Alasan penetapan keputusan"
              required={modalCandidate.alternative.id !== topCandidate.alternative.id}
              error={alasanError}
              helperText="Tersimpan ke buku riwayat keputusan usaha Anda."
            >
              {(props) => (
                <textarea
                  {...props}
                  rows={3}
                  value={alasan}
                  onChange={(e) => setAlasan(e.target.value)}
                  placeholder="Contoh: Lokasi studio lebih dekat sehingga produk makanan bisa langsung difoto."
                  className="input-field py-2.5 min-h-[88px] resize-y"
                />
              )}
            </Field>

            {saveError && (
              <div
                role="alert"
                className="p-3 rounded-[8px] border border-[var(--color-error)] bg-[var(--color-error-subtle)] text-[var(--color-error)] body-6 flex items-center gap-2"
              >
                <WarningCircle size={16} weight="regular" aria-hidden="true" />
                <span>{saveError}</span>
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={() => setModalCandidate(null)}>
                Batal
              </Button>
              <Button type="submit" variant="primary" loading={saving}>
                {saving ? "Menyimpan..." : "Simpan Keputusan ke Riwayat"}
              </Button>
            </div>
          </form>
        )}
      </DialogModal>

      {/* Smart Brief WA & Printable 1-Page MoU Modal (Decent Work SDG 8) */}
      <DialogModal
        open={Boolean(agreementCandidate && agreementContext)}
        onClose={() => setAgreementCandidate(null)}
        title="Brief WhatsApp & Lembar Kesepakatan Kerja"
        description="Rangkuman kerja sama transparan antara UMKM dan kreator lokal tanpa komisi platform."
      >
        {agreementCandidate && agreementContext && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 no-print">
              <Field id="mou-revisi" label="Batas revisi disepakati">
                {(props) => (
                  <input
                    {...props}
                    value={batasRevisi}
                    onChange={(e) => setBatasRevisi(e.target.value)}
                    className="input-field"
                  />
                )}
              </Field>
              <Field id="mou-bayar" label="Skema pembayaran langsung">
                {(props) => (
                  <input
                    {...props}
                    value={skemaPembayaran}
                    onChange={(e) => setSkemaPembayaran(e.target.value)}
                    className="input-field"
                  />
                )}
              </Field>
            </div>

            {/* Printable 1-Page MoU Sheet */}
            <div className="printable-sheet rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-[var(--color-rule)] pb-3">
                <div>
                  <p className="caption-4 text-[var(--color-accent)]">
                    Lembar Kesepakatan Ringkas (MoU 1 Halaman)
                  </p>
                  <h3 className="title-1 text-[var(--color-ink)] mt-0.5">
                    {agreementContext.briefJudul}
                  </h3>
                </div>
                <span className="font-mono text-[var(--text-xs)] px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] num shrink-0">
                  SAW #{agreementCandidate.rank} ({agreementCandidate.score.toFixed(3)})
                </span>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 body-6">
                <div className="p-3 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--color-rule)]">
                  <dt className="caption-4">Pihak Pertama (UMKM)</dt>
                  <dd className="body-4 text-[var(--color-ink)] mt-0.5">
                    {agreementContext.umkmNama}
                  </dd>
                </div>
                <div className="p-3 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--color-rule)]">
                  <dt className="caption-4">Pihak Kedua (Kreator Lokal)</dt>
                  <dd className="body-4 text-[var(--color-ink)] mt-0.5">
                    {agreementCandidate.alternative.name}
                  </dd>
                  <dd className="caption-4">
                    {candidateContacts?.[agreementCandidate.alternative.id]?.lokasi || "-"}
                  </dd>
                </div>
              </dl>

              <div className="space-y-1.5 body-6 text-[var(--color-ink-2)]">
                <p>
                  <strong className="text-[var(--color-ink)]">Ruang Lingkup:</strong>{" "}
                  {agreementContext.briefDeskripsi}
                </p>
                <p>
                  <strong className="text-[var(--color-ink)]">Tarif &amp; Anggaran:</strong> Tarif
                  awal {candidateContacts?.[agreementCandidate.alternative.id]?.tarifLabel || "-"}{" "}
                  (Batas anggaran UMKM {formatRupiah(agreementContext.anggaranMaks)})
                </p>
                <p>
                  <strong className="text-[var(--color-ink)]">Tenggat &amp; Revisi:</strong>{" "}
                  Maksimal {agreementContext.tenggatHari} hari kerja, {batasRevisi}
                </p>
                <p>
                  <strong className="text-[var(--color-ink)]">Pembayaran Langsung:</strong>{" "}
                  {skemaPembayaran} (0% komisi platform Pasar Lokal Pintar).
                </p>
              </div>

              <div className="grid grid-cols-2 gap-6 pt-5 border-t border-[var(--color-rule)] text-center caption-4">
                <div className="space-y-10">
                  <p>Pemilik UMKM</p>
                  <p className="border-t border-[var(--color-rule-2)] pt-1.5 text-[var(--color-ink)]">
                    {agreementContext.umkmNama}
                  </p>
                </div>
                <div className="space-y-10">
                  <p>Kreator Lokal</p>
                  <p className="border-t border-[var(--color-rule-2)] pt-1.5 text-[var(--color-ink)]">
                    {agreementCandidate.alternative.name}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1 no-print">
              <Button type="button" variant="secondary" size="sm" onClick={handleCopyBrief}>
                <Copy size={15} weight="regular" aria-hidden="true" />
                <span>{copiedBrief ? "Teks Brief Tersalin" : "Salin Teks Brief"}</span>
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={handlePrintAgreement}>
                <Printer size={15} weight="regular" aria-hidden="true" />
                <span>Cetak / PDF MoU</span>
              </Button>
              {candidateContacts?.[agreementCandidate.alternative.id]?.kontak && (
                <a
                  href={buildAgreementWhatsAppHref(
                    candidateContacts[agreementCandidate.alternative.id].kontak,
                    activeAgreementMessage
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--primary btn--sm"
                >
                  <WhatsappLogo size={16} weight="regular" aria-hidden="true" />
                  <span>Kirim Brief via WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        )}
      </DialogModal>
    </div>
  );
}
