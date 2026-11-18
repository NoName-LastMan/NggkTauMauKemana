"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  CheckCircle,
  CaretDown,
  Info,
  SlidersHorizontal,
  ArrowCounterClockwise,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  evaluateSaw,
  type SawAlternative,
  type SawCriterion,
  type SawRankedAlternative,
} from "@/lib/saw/engine";
import { Button } from "@/components/ui/Button";
import { DialogModal } from "@/components/ui/DialogModal";
import { Field } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/StateViews";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";

export interface SawStudioProps {
  masalahJudul: string;
  jenis: "KREATOR" | "SUPPLIER";
  referensiId?: string;
  alternatives: SawAlternative<Record<string, string | number>>[];
  initialCriteria: SawCriterion[];
  presets?: Array<{ label: string; weights: Record<string, number> }>;
  returnPath: string;
}

export function SawDecisionStudio({
  masalahJudul,
  jenis,
  referensiId,
  alternatives,
  initialCriteria,
  presets = [],
  returnPath,
}: SawStudioProps) {
  const router = useRouter();
  const [weights, setWeights] = React.useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const c of initialCriteria) map[c.id] = Math.round(c.weight * 100);
    return map;
  });

  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const [modalCandidate, setModalCandidate] =
    React.useState<SawRankedAlternative<Record<string, string | number>> | null>(null);
  const [alasan, setAlasan] = React.useState("");
  const [alasanError, setAlasanError] = React.useState<string | undefined>();
  const [saving, setSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = React.useState<string | null>(null);

  const liveCriteria: SawCriterion[] = React.useMemo(
    () =>
      initialCriteria.map((c) => ({
        ...c,
        weight: weights[c.id] ?? 0,
      })),
    [initialCriteria, weights]
  );

  const baselineEval = React.useMemo(
    () => evaluateSaw(alternatives, initialCriteria),
    [alternatives, initialCriteria]
  );

  const evaluation = React.useMemo(
    () => evaluateSaw(alternatives, liveCriteria),
    [alternatives, liveCriteria]
  );

  const topCandidate = evaluation.ranked[0] ?? null;
  const baselineTopId = baselineEval.ranked[0]?.alternative.id;
  const rankChanged =
    Boolean(topCandidate && baselineTopId) && topCandidate?.alternative.id !== baselineTopId;

  function formatCriterionValue(criterionId: string, val: number, unit?: string): string {
    if (unit === "Rp") return formatRupiah(val);
    if (unit === "hari") return `${val} hari`;
    return Number.isInteger(val) ? String(val) : val.toFixed(1);
  }

  function resetWeights() {
    const map: Record<string, number> = {};
    for (const c of initialCriteria) map[c.id] = Math.round(c.weight * 100);
    setWeights(map);
  }

  async function handleCommitDecision(e: React.FormEvent) {
    e.preventDefault();
    if (!modalCandidate || !topCandidate) return;

    const isDifferentFromTop = modalCandidate.alternative.id !== topCandidate.alternative.id;
    if (isDifferentFromTop && alasan.trim().length < 10) {
      setAlasanError(
        "Karena pilihan berbeda dari rekomendasi teratas, tulis alasan minimal 10 karakter (BR-05 / FR-51)."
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

      const res = await fetch("/api/saw/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jenis,
          judul: masalahJudul,
          referensiId,
          pilihanAkhirId: modalCandidate.alternative.id,
          pilihanAkhirNama: modalCandidate.alternative.name,
          rekomendasiTeratasId: topCandidate.alternative.id,
          rekomendasiTeratasNama: topCandidate.alternative.name,
          alasan: isDifferentFromTop
            ? alasan.trim()
            : alasan.trim() || "Mengikuti rekomendasi peringkat teratas mesin SAW.",
          bobotDipakai: normalizedWeightsMap,
          ringkasanMasukan: {
            kandidatLolos: evaluation.ranked.length,
            kandidatGugur: evaluation.excluded.length,
            catatanGugur: evaluation.excluded.map((x) => `${x.name}: ${x.ineligibleReason}`).join("; "),
          },
          peringkatSnapshot: evaluation.ranked.map((r) => ({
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
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || "Keputusan belum tersimpan.");
        return;
      }

      setModalCandidate(null);
      setAlasan("");
      setSavedSuccess(
        `Keputusan "${modalCandidate.alternative.name}" telah dicatat ke riwayat keputusan.`
      );
      router.refresh();
    } catch {
      setSaveError("Gangguan jaringan saat menyimpan keputusan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {savedSuccess && (
        <div
          role="status"
          className="rounded-[var(--radius-card)] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-[var(--color-ink)] body-4">
            <CheckCircle size={20} weight="regular" aria-hidden="true" className="text-[var(--color-accent)] shrink-0" />
            <span>{savedSuccess}</span>
          </div>
          <Button href="/umkm/riwayat" variant="secondary" size="sm">
            Lihat Riwayat Keputusan
          </Button>
        </div>
      )}

      {/* BR-01 / UT-03 Exclusion Transparency Banner */}
      {evaluation.excluded.length > 0 && (
        <details className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4">
          <summary className="flex items-center justify-between gap-3 cursor-pointer list-none min-h-[36px] body-4 text-[var(--color-ink)]">
            <span className="inline-flex items-center gap-2">
              <Info size={18} weight="regular" aria-hidden="true" className="text-[var(--color-amber)] shrink-0" />
              <span>
                {evaluation.excluded.length} alternatif disaring keluar sebelum perhitungan SAW
                (Aturan BR-01)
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
          {/* Left Sticky Sensitivity Analysis Panel (FR-33, FR-34) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-5 space-y-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--color-rule)]">
              <div className="flex items-center gap-2">
                <SlidersHorizontal
                  size={18}
                  weight="regular"
                  aria-hidden="true"
                  className="text-[var(--color-accent)]"
                />
                <h2 className="title-2 text-[var(--color-ink)]">Uji Sensitivitas Bobot</h2>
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

            {presets.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {presets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setWeights(preset.weights)}
                    className="btn btn--secondary btn--sm"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-4">
              {evaluation.normalizedCriteria.map((c) => (
                <div key={c.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor={`saw-weight-${c.id}`} className="body-4 text-[var(--color-ink)]">
                      {c.label}{" "}
                      <span className="caption-4 font-normal">
                        ({c.direction === "cost" ? "Cost" : "Benefit"})
                      </span>
                    </label>
                    <span className="font-mono text-[var(--text-sm)] font-semibold text-[var(--color-accent)] num">
                      {(c.normalizedWeight * 100).toFixed(0)}%
                    </span>
                  </div>
                  <input
                    id={`saw-weight-${c.id}`}
                    type="range"
                    min={0}
                    max={100}
                    value={weights[c.id] ?? 0}
                    onChange={(e) =>
                      setWeights((prev) => ({ ...prev, [c.id]: Number(e.target.value) }))
                    }
                    className="w-full min-h-[36px] accent-[var(--color-accent)] cursor-pointer"
                  />
                  <p className="caption-4">{c.plainDescription}</p>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-[8px] border border-[var(--color-rule)] bg-[var(--color-paper)] space-y-1">
              <div className="flex items-center justify-between caption-4">
                <span>Total input bobot</span>
                <span className="font-mono num text-[var(--color-ink)]">
                  {evaluation.rawWeightSum}
                </span>
              </div>
              <p className="caption-4">
                {evaluation.weightsAutoNormalized
                  ? "Total bobot otomatis dinormalkan agar jumlahnya sama dengan 1.00 (FR-34)."
                  : "Jumlah bobot seimbang (1.00)."}
              </p>
              {rankChanged && topCandidate && (
                <p className="caption-4 text-[var(--color-amber)] font-semibold pt-1">
                  Peringkat teratas berubah menjadi {topCandidate.alternative.name} akibat perubahan
                  bobot.
                </p>
              )}
            </div>
          </aside>

          {/* Right: Live Ranked Candidates & Traceable Explanation (FR-30..32) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="body-4 text-[var(--color-ink-2)]">
                Menampilkan <strong className="num text-[var(--color-ink)]">{evaluation.ranked.length}</strong>{" "}
                kandidat lolos syarat wajib
              </p>
              <span className="caption-4">
                Klik &quot;Lihat rincian hitungan&quot; untuk menelusuri nilai normalisasi per
                kriteria
              </span>
            </div>

            <div className="space-y-4">
              {evaluation.ranked.map((row) => {
                const isTop = row.rank === 1;
                const isExpanded = expandedId === row.alternative.id;
                const segmentOpacities = [1, 0.7, 0.45, 0.25];

                return (
                  <motion.article
                    layout
                    key={row.alternative.id}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    className={cn(
                      "rounded-[var(--radius-card)] border bg-[var(--color-paper)] p-5 space-y-4",
                      isTop ? "border-[var(--color-accent)]" : "border-[var(--color-rule)]"
                    )}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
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

                      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                        <div className="text-left sm:text-right">
                          <span className="caption-4 block">Skor Total SAW</span>
                          <span className="heading-5 font-mono text-[var(--color-ink)] num">
                            {row.score.toFixed(4)}
                          </span>
                        </div>

                        <Button
                          variant={isTop ? "primary" : "secondary"}
                          size="md"
                          onClick={() => {
                            setModalCandidate(row);
                            setAlasan("");
                            setAlasanError(undefined);
                            setSaveError(null);
                          }}
                        >
                          Tetapkan Pilihan Ini
                        </Button>
                      </div>
                    </div>

                    {/* Stacked Contribution Bar (hallmark data-viz.md: horizontal bar from 0, lightness ramp) */}
                    <div className="space-y-2">
                      <div className="h-3 w-full rounded-full bg-[var(--color-paper-2)] overflow-hidden flex">
                        {row.breakdown.map((item, idx) => (
                          <div
                            key={item.criterionId}
                            style={{
                              width: `${Math.max(0, item.contribution * 100)}%`,
                              backgroundColor: "var(--color-accent)",
                              opacity: segmentOpacities[idx % segmentOpacities.length],
                            }}
                            className="h-full transition-opacity duration-300 ease-[var(--ease-out)]"
                            title={`${item.label}: +${item.contribution.toFixed(4)}`}
                          />
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-x-4 gap-y-1 caption-4 num">
                          {row.breakdown.map((b) => {
                            const crit = initialCriteria.find((c) => c.id === b.criterionId);
                            return (
                              <span key={b.criterionId}>
                                {b.label}:{" "}
                                <strong className="text-[var(--color-ink)]">
                                  {formatCriterionValue(b.criterionId, b.rawValue, crit?.unit)}
                                </strong>{" "}
                                (+{b.contribution.toFixed(3)})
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
                            {isExpanded ? "Sembunyikan rincian" : "Lihat rincian hitungan"}
                          </span>
                          <CaretDown
                            size={14}
                            weight="regular"
                            aria-hidden="true"
                            className={cn(
                              "motion-safe:transition-transform motion-safe:duration-[var(--dur-short)] motion-safe:ease-[var(--ease-out)] motion-reduce:transition-none",
                              isExpanded && "rotate-180"
                            )}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Traceable Normalization Table (FR-32, NFR-05) */}
                    {isExpanded && (
                      <div className="pt-3 border-t border-[var(--color-rule)] overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-[var(--color-rule)] caption-4">
                              <th className="py-2 pr-4 font-medium">Kriteria</th>
                              <th className="py-2 pr-4 font-medium">Arah</th>
                              <th className="py-2 pr-4 font-medium">Nilai Awal</th>
                              <th className="py-2 pr-4 font-medium">Rumus Normalisasi</th>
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
                                    {formatCriterionValue(b.criterionId, b.rawValue, crit?.unit)}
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
                    )}
                  </motion.article>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Commit Final Decision Modal (BR-04, BR-05, FR-51) */}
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
                <strong>Catatan Aturan BR-05:</strong> Pilihan Anda berbeda dari rekomendasi teratas
                sistem (<strong>{topCandidate.alternative.name}</strong>). Wajib sertakan alasan
                tertulis sebelum menyimpan.
              </div>
            ) : (
              <p className="body-6 text-[var(--color-ink-2)]">
                Pilihan ini sesuai dengan rekomendasi peringkat teratas mesin SAW. Anda boleh
                menambahkan catatan opsional untuk arsip keputusan.
              </p>
            )}

            <Field
              id="alasan-keputusan"
              label="Alasan penetapan keputusan"
              required={modalCandidate.alternative.id !== topCandidate.alternative.id}
              error={alasanError}
              helperText="Alasan tersimpan ke log riwayat agar dapat dievaluasi kembali."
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
    </div>
  );
}

