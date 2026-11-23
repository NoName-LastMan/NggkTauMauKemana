"use client";

import * as React from "react";
import { ArrowsLeftRight, CheckCircle, Trophy } from "@phosphor-icons/react";
import type { SawCriterion, SawRankedAlternative } from "@/lib/saw/engine";
import {
  buildHeadToHeadRows,
  computeRadarGridPolygon,
  computeRadarPoints,
} from "@/lib/saw/radar";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";

function formatMetricVal(val: number, unit?: string): string {
  if (unit === "Rp") return formatRupiah(val);
  if (unit === "hari") return `${val} hari`;
  return Number.isInteger(val) ? String(val) : val.toFixed(1);
}

interface SawRadarComparisonProps<T> {
  ranked: SawRankedAlternative<T>[];
  criteria: SawCriterion[];
  onSelectCandidate?: (candidate: SawRankedAlternative<T>) => void;
  actionLabel?: string;
}

export function SawRadarComparison<T>({
  ranked,
  criteria,
  onSelectCandidate,
  actionLabel = "Tetapkan Pilihan",
}: SawRadarComparisonProps<T>) {
  const [challengerId, setChallengerId] = React.useState<string>("");

  const primary = ranked[0];
  const challengers = ranked.slice(1);
  const challenger =
    challengers.find((c) => c.alternative.id === challengerId) || challengers[0] || null;

  if (!primary || !challenger) {
    return (
      <div className="surface-card p-6 text-center body-6 text-[var(--color-muted)]">
        Tambahkan minimal dua kandidat yang lolos syarat agar perbandingan radar dapat ditampilkan.
      </div>
    );
  }

  const cx = 140;
  const cy = 128;
  const maxR = 82;
  const labelR = 106;

  const primaryPoints = computeRadarPoints(
    criteria.map((c) => {
      const b = primary.breakdown.find((x) => x.criterionId === c.id);
      return {
        criterionId: c.id,
        label: c.label,
        normalizedValue: b?.normalizedValue ?? 0,
        rawValue: b?.rawValue ?? 0,
      };
    }),
    cx,
    cy,
    maxR,
    labelR
  );

  const challengerPoints = computeRadarPoints(
    criteria.map((c) => {
      const b = challenger.breakdown.find((x) => x.criterionId === c.id);
      return {
        criterionId: c.id,
        label: c.label,
        normalizedValue: b?.normalizedValue ?? 0,
        rawValue: b?.rawValue ?? 0,
      };
    }),
    cx,
    cy,
    maxR,
    labelR
  );

  const primaryPolygon = primaryPoints.map((p) => `${p.x},${p.y}`).join(" ");
  const challengerPolygon = challengerPoints.map((p) => `${p.x},${p.y}`).join(" ");
  const headToHeadRows = buildHeadToHeadRows(primary, challenger, criteria);

  return (
    <div className="surface-elevated p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <ArrowsLeftRight size={18} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
            <h3 className="title-2 text-[var(--color-ink)]">
              Duel Visual Peringkat #1 vs Pembanding
            </h3>
          </div>
          <p className="caption-2">
            Bentuk poligon langsung berubah saat bobot atau kandidat pembanding diganti.
          </p>
        </div>

        {challengers.length > 1 && (
          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="radar-challenger-select" className="caption-4 text-[var(--color-ink-2)]">
              Bandingkan dengan:
            </label>
            <select
              id="radar-challenger-select"
              value={challenger.alternative.id}
              onChange={(e) => setChallengerId(e.target.value)}
              className="input-field min-h-[38px] py-1 text-sm w-auto"
            >
              {challengers.map((c) => (
                <option key={c.alternative.id} value={c.alternative.id}>
                  #{c.rank} {c.alternative.name} ({Math.round(c.score * 100)}%)
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left: Crisp Multi-Axis SVG Radar */}
        <div className="md:col-span-5 flex flex-col items-center gap-3">
          <svg
            viewBox="-56 -6 392 268"
            className="w-full max-w-[340px] h-auto"
            role="img"
            aria-label={`Diagram radar perbandingan ${primary.alternative.name} melawan ${challenger.alternative.name}`}
          >
            {/* Concentric Grid Polygons */}
            {[0.25, 0.5, 0.75, 1].map((scale) => (
              <polygon
                key={scale}
                points={computeRadarGridPolygon(criteria.length, cx, cy, maxR * scale)}
                fill="none"
                stroke="var(--color-rule-2)"
                strokeWidth={scale === 1 ? "1.25" : "0.85"}
                strokeDasharray={scale === 1 ? undefined : "3 3"}
              />
            ))}

            {/* Radial Axis Spokes */}
            {primaryPoints.map((pt) => {
              const endX = cx + maxR * Math.cos(pt.angleRad);
              const endY = cy + maxR * Math.sin(pt.angleRad);
              return (
                <line
                  key={`axis-${pt.criterionId}`}
                  x1={cx}
                  y1={cy}
                  x2={endX}
                  y2={endY}
                  stroke="var(--color-rule)"
                  strokeWidth="1"
                />
              );
            })}

            {/* Challenger Polygon (Marine Teal dashed) */}
            <polygon
              points={challengerPolygon}
              fill="var(--color-success)"
              fillOpacity="0.16"
              stroke="var(--color-success)"
              strokeWidth="2"
              strokeDasharray="5 3"
            />

            {/* Primary #1 Polygon (Ocean Navy solid) */}
            <polygon
              points={primaryPolygon}
              fill="var(--color-accent)"
              fillOpacity="0.22"
              stroke="var(--color-accent)"
              strokeWidth="2.5"
            />

            {/* Vertices */}
            {challengerPoints.map((pt) => (
              <circle
                key={`c-dot-${pt.criterionId}`}
                cx={pt.x}
                cy={pt.y}
                r="3.5"
                fill="var(--color-success)"
              />
            ))}
            {primaryPoints.map((pt) => (
              <circle
                key={`p-dot-${pt.criterionId}`}
                cx={pt.x}
                cy={pt.y}
                r="4.5"
                fill="var(--color-accent)"
              />
            ))}

            {/* Axis Labels */}
            {primaryPoints.map((pt) => {
              const anchor =
                Math.abs(pt.labelX - cx) < 12
                  ? "middle"
                  : pt.labelX > cx
                  ? "start"
                  : "end";
              return (
                <text
                  key={`lbl-${pt.criterionId}`}
                  x={pt.labelX}
                  y={pt.labelY}
                  textAnchor={anchor}
                  dominantBaseline="middle"
                  fill="var(--color-ink)"
                  fontSize="11"
                  fontWeight="600"
                >
                  {pt.label}
                </text>
              );
            })}
          </svg>

          {/* Legend Pills */}
          <div className="flex flex-wrap items-center justify-center gap-3 caption-4">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] font-semibold">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[var(--color-accent)]" />
              <span>
                #1 {primary.alternative.name} ({Math.round(primary.score * 100)}%)
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--color-success-subtle)] text-[var(--color-success)] font-semibold">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[var(--color-success)]" />
              <span>
                #{challenger.rank} {challenger.alternative.name} ({Math.round(challenger.score * 100)}%)
              </span>
            </span>
          </div>
        </div>

        {/* Right: Per-Criterion Head-to-Head Breakdown */}
        <div className="md:col-span-7 space-y-3.5">
          {headToHeadRows.map((row) => (
            <div
              key={row.criterionId}
              className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="body-4 text-[var(--color-ink)]">{row.label}</span>
                <span
                  className={cn(
                    "px-2 py-0.5 rounded-[var(--radius-pill)] caption-4 font-semibold",
                    row.winner === "primary"
                      ? "bg-[var(--color-accent-subtle)] text-[var(--color-accent)]"
                      : row.winner === "challenger"
                      ? "bg-[var(--color-success-subtle)] text-[var(--color-success)]"
                      : "bg-[var(--color-paper-2)] text-[var(--color-ink-2)]"
                  )}
                >
                  {row.winner === "primary"
                    ? `Unggul: ${primary.alternative.name}`
                    : row.winner === "challenger"
                    ? `Unggul: ${challenger.alternative.name}`
                    : "Seimbang"}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between caption-4 font-mono num">
                  <span className="text-[var(--color-ink)] truncate pr-2">
                    #1 {primary.alternative.name}
                  </span>
                  <span className="text-[var(--color-accent)] font-semibold shrink-0">
                    {formatMetricVal(row.primaryRaw, row.unit)} (+{Math.round(row.primaryContrib * 100)} poin)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[var(--color-paper-2)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--color-accent)] transition-all duration-300"
                    style={{ width: `${Math.max(6, Math.round(row.primaryNorm * 100))}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between caption-4 font-mono num">
                  <span className="text-[var(--color-ink-2)] truncate pr-2">
                    #{challenger.rank} {challenger.alternative.name}
                  </span>
                  <span className="text-[var(--color-success)] font-semibold shrink-0">
                    {formatMetricVal(row.challengerRaw, row.unit)} (+{Math.round(row.challengerContrib * 100)} poin)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[var(--color-paper-2)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--color-success)] transition-all duration-300"
                    style={{ width: `${Math.max(6, Math.round(row.challengerNorm * 100))}%` }}
                  />
                </div>
              </div>
            </div>
          ))}

          {onSelectCandidate && (
            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onSelectCandidate(primary)}
                className="btn btn--primary btn--sm"
              >
                <Trophy size={15} weight="fill" aria-hidden="true" />
                <span>
                  {actionLabel}: {primary.alternative.name}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onSelectCandidate(challenger)}
                className="btn btn--secondary btn--sm"
              >
                <CheckCircle size={15} weight="regular" aria-hidden="true" />
                <span>
                  {actionLabel}: {challenger.alternative.name}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

