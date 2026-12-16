"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CheckCircle,
  Clock,
  Sparkle,
  Storefront,
  WarningCircle,
} from "@phosphor-icons/react";
import type { UserRole } from "@/lib/auth/token";
import {
  computeReadinessScore,
  type EtalaseQualityLevel,
  type FotoQualityLevel,
  type KemasanQualityLevel,
  type KontenQualityLevel,
} from "@/lib/saw/readiness-quiz";
import { ScoreRing } from "@/components/saw/ScoreRing";
import { BentoCard } from "@/components/ui/BentoDashboardWidgets";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";

interface VisualReadinessQuizProps {
  userRole: UserRole | null;
  isUmkmVerified?: boolean;
  compact?: boolean;
}

const FOTO_OPTIONS: Array<{ value: FotoQualityLevel; label: string }> = [
  { value: "seadanya", label: "Foto HP Seadanya" },
  { value: "cukup", label: "Cukup Terang" },
  { value: "profesional", label: "Studio / Rapi" },
];

const KEMASAN_OPTIONS: Array<{ value: KemasanQualityLevel; label: string }> = [
  { value: "polos", label: "Plastik / Polos" },
  { value: "stiker", label: "Stiker Sederhana" },
  { value: "bermerek", label: "Kemasan Bermerek" },
];

const KONTEN_OPTIONS: Array<{ value: KontenQualityLevel; label: string }> = [
  { value: "jarang", label: "Jarang Posting" },
  { value: "kadang", label: "1–2x Seminggu" },
  { value: "rutin", label: "Rutin & Terjadwal" },
];

const ETALASE_OPTIONS: Array<{ value: EtalaseQualityLevel; label: string }> = [
  { value: "belum", label: "Belum Punya Link" },
  { value: "chat", label: "Kirim Foto via WA" },
  { value: "rapi", label: "Etalase Digital Rapi" },
];

const BUDGET_PRESETS = [175000, 250000, 350000, 500000];

export function VisualReadinessQuiz({
  userRole,
  isUmkmVerified = false,
  compact = false,
}: VisualReadinessQuizProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const quizId = React.useId();

  const [foto, setFoto] = React.useState<FotoQualityLevel>("seadanya");
  const [kemasan, setKemasan] = React.useState<KemasanQualityLevel>("stiker");
  const [konten, setKonten] = React.useState<KontenQualityLevel>("jarang");
  const [etalase, setEtalase] = React.useState<EtalaseQualityLevel>("chat");
  const [anggaran, setAnggaran] = React.useState<number>(250000);
  const [tenggatHari, setTenggatHari] = React.useState<number>(5);

  const result = React.useMemo(
    () =>
      computeReadinessScore({
        foto,
        kemasan,
        konten,
        etalase,
        anggaran,
        tenggatHari,
      }),
    [foto, kemasan, konten, etalase, anggaran, tenggatHari]
  );

  const kreatorGalleryHref = `/kreator-lokal?kategori=${encodeURIComponent(
    result.recommendedKategoriSlug
  )}&maxHarga=${result.maxHarga}&smart=1`;

  const briefPrefillHref = `/umkm/kreator/permintaan-baru?kategori=${encodeURIComponent(
    result.recommendedKategoriNama
  )}&anggaran=${result.maxHarga}&tenggat=${result.tenggatHari}&sumber=diagnosa`;

  const levelBadgeTone =
    result.levelLabel === "Siap Bersaing"
      ? "bg-[var(--color-success-subtle)] text-[var(--color-success)] border-[var(--color-success)]"
      : result.levelLabel === "Berkembang"
      ? "bg-[var(--color-accent-subtle)] text-[var(--color-accent)] border-[var(--color-accent)]"
      : "bg-[var(--color-amber-subtle)] text-[var(--color-amber)] border-[var(--color-amber)]";

  function renderSegmentedRow<T extends string>(
    groupKey: string,
    label: string,
    current: T,
    options: Array<{ value: T; label: string }>,
    onSelect: (val: T) => void
  ) {
    return (
      <div className="space-y-1.5">
        <p className="body-5 font-semibold text-[var(--color-ink)]">{label}</p>
        <div
          role="radiogroup"
          aria-label={label}
          className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[var(--color-paper-2)] border border-[var(--color-rule)]"
        >
          {options.map((opt) => {
            const active = current === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSelect(opt.value)}
                className={cn(
                  "relative min-h-[38px] px-2.5 py-1.5 rounded-[9px] text-xs font-semibold cursor-pointer transition-colors text-center",
                  active
                    ? "text-[var(--color-accent-ink)]"
                    : "text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : `${quizId}-${groupKey}`}
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-[9px] bg-[var(--color-accent)] shadow-[var(--shadow-btn-primary)]"
                  />
                )}
                <span className="relative z-10 line-clamp-1">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <section
      id="diagnosa-kesiapan"
      aria-labelledby={`${quizId}-heading`}
      className={cn(
        compact
          ? "py-4"
          : "py-12 lg:py-16 bg-[var(--color-paper)] border-b border-[var(--color-rule)]"
      )}
    >
      <div className={cn(!compact && "container-page")}>
        <BentoCard className="p-5 sm:p-7 lg:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
            {/* Left 7 Cols: 30-Second Interactive Inputs */}
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4 font-bold">
                  <Sparkle size={13} weight="fill" aria-hidden="true" />
                  <span>Diagnosa Cepat 30 Detik</span>
                </span>
                <h2 id={`${quizId}-heading`} className="heading-3 text-[var(--color-ink)]">
                  Cek kesiapan visual &amp; toko digital usahamu
                </h2>
                <p className="body-6 text-[var(--color-ink-2)]">
                  Pilih kondisi usaha saat ini agar sistem merekomendasikan langkah peningkatan dan
                  kategori kreator yang paling berdampak.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {renderSegmentedRow("foto", "1. Kondisi Foto Produk", foto, FOTO_OPTIONS, setFoto)}
                {renderSegmentedRow(
                  "kemasan",
                  "2. Kemasan & Label",
                  kemasan,
                  KEMASAN_OPTIONS,
                  setKemasan
                )}
                {renderSegmentedRow(
                  "konten",
                  "3. Konten Promosi",
                  konten,
                  KONTEN_OPTIONS,
                  setKonten
                )}
                {renderSegmentedRow(
                  "etalase",
                  "4. Katalog & Etalase",
                  etalase,
                  ETALASE_OPTIONS,
                  setEtalase
                )}
              </div>

              {/* Budget & Turnaround Row */}
              <div className="pt-2 border-t border-[var(--color-rule)] grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                <div className="sm:col-span-8 space-y-1.5">
                  <p className="caption-4 font-semibold text-[var(--color-ink-2)]">
                    Target anggaran kolaborasi kreatif
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {BUDGET_PRESETS.map((b) => {
                      const active = anggaran === b;
                      return (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setAnggaran(b)}
                          className={cn(
                            "min-h-[36px] px-3 rounded-lg border font-mono text-xs font-semibold num cursor-pointer transition-colors",
                            active
                              ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)]"
                              : "border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink-2)] hover:border-[var(--color-rule-2)]"
                          )}
                        >
                          {formatRupiah(b)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-4 space-y-1.5">
                  <label
                    htmlFor={`${quizId}-tenggat`}
                    className="caption-4 font-semibold text-[var(--color-ink-2)] inline-flex items-center gap-1"
                  >
                    <Clock size={13} weight="bold" aria-hidden="true" />
                    <span>Target selesai</span>
                  </label>
                  <select
                    id={`${quizId}-tenggat`}
                    value={tenggatHari}
                    onChange={(e) => setTenggatHari(Number(e.target.value))}
                    className="input-field min-h-[36px] py-1 text-xs font-semibold"
                  >
                    <option value={3}>3 hari kerja</option>
                    <option value={5}>5 hari kerja</option>
                    <option value={7}>7 hari kerja</option>
                    <option value={14}>14 hari kerja</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Live Telemetry Readout & Role-Aware Next Step */}
            <div className="lg:col-span-5 rounded-2xl border border-[var(--color-rule-2)] bg-[var(--color-paper-2)]/70 p-5 sm:p-6 space-y-5">
              <div className="flex items-center gap-4">
                <ScoreRing percent={result.scorePercent} highlight size={76} />
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="caption-4 font-mono uppercase tracking-wider text-[var(--color-muted)]">
                      Level Usaha
                    </span>
                    <span
                      className={cn(
                        "px-2.5 py-0.5 rounded-full border text-xs font-bold",
                        levelBadgeTone
                      )}
                    >
                      {result.levelLabel}
                    </span>
                  </div>
                  <p className="body-4 font-bold text-[var(--color-ink)]">
                    Prioritas: {result.recommendedKategoriNama}
                  </p>
                </div>
              </div>

              <p className="body-6 text-[var(--color-ink-2)]">{result.headline}</p>

              {/* 4-Dimension Mini Progress Bars */}
              <div className="grid grid-cols-2 gap-2.5">
                {result.dimensions.map((dim) => (
                  <div
                    key={dim.id}
                    className="rounded-xl bg-[var(--color-paper-elevated)] border border-[var(--color-rule)] p-2.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-1 caption-4">
                      <span className="text-[var(--color-ink-2)] truncate">{dim.label}</span>
                      <span className="font-mono font-bold num text-[var(--color-ink)]">
                        {dim.score}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[var(--color-paper-2)] overflow-hidden">
                      <motion.div
                        initial={false}
                        animate={{ width: `${dim.score}%` }}
                        transition={{ duration: prefersReduced ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
                        className={cn(
                          "h-full rounded-full",
                          dim.score >= 85
                            ? "bg-[var(--color-success)]"
                            : dim.score >= 55
                            ? "bg-[var(--color-accent)]"
                            : "bg-[var(--color-amber)]"
                        )}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <ul className="space-y-1.5 pt-1">
                {result.nextSteps.map((step) => (
                  <li key={step} className="flex items-start gap-2 caption-4 text-[var(--color-ink-2)]">
                    <CheckCircle
                      size={15}
                      weight="fill"
                      aria-hidden="true"
                      className="text-[var(--color-success)] shrink-0 mt-0.5"
                    />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>

              {/* Role-Aware Action Buttons (Zero Role Leakage) */}
              <div className="pt-2 border-t border-[var(--color-rule)] flex flex-col gap-2.5">
                <Link
                  href={kreatorGalleryHref}
                  className="btn btn--primary min-h-[44px] w-full justify-center no-underline"
                >
                  <span>Lihat Kreator Paling Cocok (SAW)</span>
                  <ArrowRight size={15} weight="bold" className="m-arrow" aria-hidden="true" />
                </Link>

                {userRole === "UMKM" && isUmkmVerified && (
                  <Link
                    href={briefPrefillHref}
                    className="btn btn--secondary min-h-[42px] w-full justify-center no-underline"
                  >
                    <span>Buat Brief Otomatis ({formatRupiah(result.maxHarga)})</span>
                  </Link>
                )}

                {userRole === "UMKM" && !isUmkmVerified && (
                  <Link
                    href="/menunggu-verifikasi"
                    className="btn btn--secondary min-h-[42px] w-full justify-center no-underline"
                  >
                    <WarningCircle size={15} weight="bold" aria-hidden="true" />
                    <span>Cek Status Verifikasi Usaha</span>
                  </Link>
                )}

                {userRole === null && (
                  <Link
                    href="/daftar?peran=UMKM"
                    className="btn btn--secondary min-h-[42px] w-full justify-center no-underline"
                  >
                    <Storefront size={15} weight="bold" aria-hidden="true" />
                    <span>Buka Toko &amp; Akun UMKM Gratis</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </BentoCard>
      </div>
    </section>
  );
}

