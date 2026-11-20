"use client";

import * as React from "react";
import Link from "next/link";
import { MapPin } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

export interface DistrictClusterNode {
  id: string;
  nama: string;
  kota?: string;
  umkmCount: number;
  kreatorCount?: number;
  kunjungan?: number;
}

const KNOWN_COORDS: Record<string, { x: number; y: number }> = {
  "semarang tengah": { x: 265, y: 82 },
  pedurungan: { x: 430, y: 112 },
  gunungpati: { x: 145, y: 196 },
  banyumanik: { x: 270, y: 215 },
  tembalang: { x: 392, y: 204 },
};

const FALLBACK_SLOTS = [
  { x: 120, y: 95 },
  { x: 465, y: 185 },
  { x: 210, y: 145 },
  { x: 345, y: 135 },
  { x: 485, y: 78 },
];

function resolveCoord(nama: string, idx: number): { x: number; y: number } {
  const lower = nama.toLowerCase();
  for (const [key, pos] of Object.entries(KNOWN_COORDS)) {
    if (lower.includes(key)) return pos;
  }
  return FALLBACK_SLOTS[idx % FALLBACK_SLOTS.length];
}

export function LocalClusterMap({
  clusters,
  selectedId = "",
  onSelect,
  hrefBase,
  title = "Peta Klaster Ekosistem Kecamatan",
  subtitle = "Klik titik wilayah untuk menyaring etalase UMKM terverifikasi di area tersebut.",
}: {
  clusters: DistrictClusterNode[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  hrefBase?: string;
  title?: string;
  subtitle?: string;
}) {
  const nodes = clusters.map((c, idx) => ({
    ...c,
    ...resolveCoord(c.nama, idx),
    totalEntities: c.umkmCount + (c.kreatorCount ?? 0),
  }));

  const maxTotal = Math.max(1, ...nodes.map((n) => n.totalEntities));

  return (
    <section
      aria-label={title}
      className="surface-elevated p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 caption-4 text-[var(--color-accent)]">
            <MapPin size={15} weight="regular" aria-hidden="true" />
            <span>Sebaran Wilayah Lokal</span>
          </div>
          <h2 className="title-1 text-[var(--color-ink)]">{title}</h2>
          <p className="caption-2">{subtitle}</p>
        </div>

        {onSelect && selectedId ? (
          <button
            type="button"
            onClick={() => onSelect("")}
            className="btn btn--secondary btn--sm"
          >
            Tampilkan Semua Wilayah
          </button>
        ) : null}
      </div>

      {/* Schematic Interactive SVG Map (zero external tile API, semantic tokens only) */}
      <div className="rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] overflow-hidden p-3">
        <svg
          viewBox="0 0 560 270"
          className="w-full h-auto"
          role="img"
          aria-label={`Peta skematik ${nodes.length} klaster kecamatan Pasar Lokal Pintar`}
        >
          {/* Coordinate grid lines */}
          {[70, 140, 210].map((y) => (
            <line
              key={`h-${y}`}
              x1="16"
              y1={y}
              x2="544"
              y2={y}
              stroke="var(--color-rule)"
              strokeDasharray="3 5"
              strokeWidth="1"
            />
          ))}
          {[140, 280, 420].map((x) => (
            <line
              key={`v-${x}`}
              x1={x}
              y1="16"
              x2={x}
              y2="254"
              stroke="var(--color-rule)"
              strokeDasharray="3 5"
              strokeWidth="1"
            />
          ))}

          {/* Schematic regional road corridors */}
          <path
            d="M 145 196 Q 210 155 265 82 T 430 112 M 265 82 Q 275 150 270 215 L 392 204 L 430 112"
            fill="none"
            stroke="var(--color-rule-2)"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Interactive Cluster Nodes */}
          {nodes.map((node) => {
            const isSelected = selectedId === node.id;
            const radius = 15 + Math.round((node.totalEntities / maxTotal) * 14);
            const shortName = node.nama.replace(/^Kec\.\s*/i, "");

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={onSelect ? () => onSelect(isSelected ? "" : node.id) : undefined}
                style={{ cursor: onSelect ? "pointer" : "default" }}
              >
                <circle
                  r={radius + 6}
                  fill="var(--color-accent)"
                  opacity={isSelected ? 0.24 : 0.1}
                />
                <circle
                  r={radius}
                  fill={isSelected ? "var(--color-ink)" : "var(--color-accent)"}
                  stroke="var(--surface-elevated)"
                  strokeWidth="2.5"
                />
                <text
                  textAnchor="middle"
                  dy="4"
                  fill="var(--color-accent-ink)"
                  fontSize="12"
                  fontWeight="700"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {node.totalEntities}
                </text>
                <text
                  y={radius + 17}
                  textAnchor="middle"
                  fill="var(--color-ink)"
                  fontSize="11.5"
                  fontWeight={isSelected ? "700" : "600"}
                >
                  {shortName}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Accessible District Selector Cards (keyboard & touch parity) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {nodes.map((node) => {
          const isSelected = selectedId === node.id;
          const cardClass = cn(
            "p-3 rounded-[8px] border text-left transition-colors flex flex-col gap-1 no-underline",
            isSelected
              ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-ink)]"
              : "border-[var(--color-rule)] bg-[var(--color-paper)] hover:border-[var(--color-rule-2)] text-[var(--color-ink)]"
          );

          const inner = (
            <>
              <span className="body-4 truncate">{node.nama}</span>
              <span className="caption-4 num">
                {node.umkmCount} UMKM
                {node.kreatorCount !== undefined ? `, ${node.kreatorCount} Kreator` : ""}
              </span>
            </>
          );

          if (onSelect) {
            return (
              <button
                key={node.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelect(isSelected ? "" : node.id)}
                className={cn(cardClass, "cursor-pointer")}
              >
                {inner}
              </button>
            );
          }

          return (
            <Link
              key={node.id}
              href={`${hrefBase || "/etalase"}?area=${encodeURIComponent(node.id)}`}
              className={cardClass}
            >
              {inner}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

