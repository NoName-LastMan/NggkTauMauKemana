"use client";

import * as React from "react";
import { Table } from "@phosphor-icons/react";
import type { SawEvaluationResult } from "@/lib/saw/engine";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";

function formatVal(val: number, unit?: string): string {
  if (unit === "Rp") return formatRupiah(val);
  if (unit === "hari") return `${val} hr`;
  return Number.isInteger(val) ? String(val) : val.toFixed(1);
}

export function SawMatrixTable<T>({
  evaluation,
}: {
  evaluation: SawEvaluationResult<T>;
}) {
  if (evaluation.ranked.length === 0) return null;

  return (
    <div className="surface-elevated p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-3.5">
        <div className="flex items-center gap-2">
          <Table size={18} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
          <h3 className="title-2 text-[var(--color-ink)]">
            Matriks Perhitungan SAW Transparan (X, R, dan V)
          </h3>
        </div>
        <span className="caption-4 text-[var(--color-muted)]">
          Angka otomatis berubah real-time saat bobot digeser
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--color-rule)] caption-4 text-[var(--color-ink-2)]">
              <th className="py-2.5 pr-3 font-semibold">Peringkat &amp; Kandidat</th>
              {evaluation.normalizedCriteria.map((c) => {
                const ext = evaluation.columnExtremes[c.id];
                return (
                  <th key={c.id} className="py-2.5 px-3 font-semibold">
                    <div className="space-y-0.5">
                      <span className="block text-[var(--color-ink)]">
                        {c.label} ({Math.round(c.normalizedWeight * 100)}%)
                      </span>
                      <span className="block font-mono font-normal text-[var(--color-muted)]">
                        {c.direction === "cost"
                          ? `Biaya (min ${formatVal(ext?.min ?? 0, c.unit)})`
                          : `Manfaat (maks ${formatVal(ext?.max ?? 0, c.unit)})`}
                      </span>
                    </div>
                  </th>
                );
              })}
              <th className="py-2.5 pl-3 text-right font-semibold text-[var(--color-ink)]">
                Skor Akhir (V)
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--color-rule)]">
            {evaluation.ranked.map((row) => {
              const isTop = row.rank === 1;
              return (
                <tr
                  key={row.alternative.id}
                  className={cn(isTop && "bg-[var(--color-accent-subtle)]")}
                >
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold num",
                          isTop
                            ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                            : "bg-[var(--color-paper-2)] text-[var(--color-ink)] border border-[var(--color-rule)]"
                        )}
                      >
                        #{row.rank}
                      </span>
                      <span className="body-5 font-semibold text-[var(--color-ink)]">
                        {row.alternative.name}
                      </span>
                    </div>
                  </td>

                  {row.breakdown.map((b) => {
                    const crit = evaluation.normalizedCriteria.find((c) => c.id === b.criterionId);
                    const isOptimal = Math.abs(b.normalizedValue - 1) < 1e-4;
                    return (
                      <td key={b.criterionId} className="py-3 px-3 font-mono num">
                        <div className="space-y-0.5">
                          <span className="block caption-4 text-[var(--color-ink)]">
                            X = {formatVal(b.rawValue, crit?.unit)}
                          </span>
                          <span
                            className={cn(
                              "block caption-4",
                              isOptimal
                                ? "text-[var(--color-success)] font-semibold"
                                : "text-[var(--color-ink-2)]"
                            )}
                          >
                            R = {b.normalizedValue.toFixed(3)}
                          </span>
                          <span className="block caption-4 text-[var(--color-accent)]">
                            w*R = +{b.contribution.toFixed(3)}
                          </span>
                        </div>
                      </td>
                    );
                  })}

                  <td className="py-3 pl-3 text-right font-mono num">
                    <span className="body-4 font-semibold text-[var(--color-ink)] block">
                      {row.score.toFixed(4)}
                    </span>
                    <span className="caption-4 text-[var(--color-accent)] font-semibold">
                      {Math.round(row.score * 100)}% Cocok
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="caption-4 text-[var(--color-ink-2)] pt-2 border-t border-[var(--color-rule)]">
        Rumus: Kriteria Biaya menggunakan nilai terendah dibagi nilai kandidat (min / X), kriteria
        Manfaat menggunakan nilai kandidat dibagi nilai tertinggi (X / maks), lalu dijumlahkan
        setelah dikalikan bobot prioritas (V = jumlah w dikali R).
      </p>
    </div>
  );
}

