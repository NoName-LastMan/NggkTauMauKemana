"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle,
  Palette,
  QrCode,
  SlidersHorizontal,
  Sparkle,
  Storefront,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

interface UmkmHeroMetrics {
  umkmCount: number;
  kreatorCount: number;
  keputusanCount: number;
}

const UPGRADE_LEAPS = [
  {
    id: "toko",
    step: "01",
    shortLabel: "Toko & QR",
    badge: "0% Komisi Permanen",
    title: "Etalase Digital 10 Tema Tanpa Coding",
    desc: "Ubah tampilan toko seketika, cetak poster QR meja kasir A5, dan terima pesanan langsung ke WhatsApp pemilik.",
    highlights: [
      "10 paket tema siap pakai (Cobalt, Nusantara, Brutalist, Matcha)",
      "Laci pesanan WhatsApp otomatis tanpa potongan aplikasi",
    ],
    ctaLabel: "Coba Demo 10 Tema",
    ctaHref: "#paket-tema-toko",
    icon: QrCode,
  },
  {
    id: "kreator",
    step: "02",
    shortLabel: "Kreator Lokal",
    badge: "Bursa 2 Arah Semarang",
    title: "Upgrade Foto & Kemasan bareng Studio Lokal",
    desc: "Pilih paket layanan transparan atau buka brief kebutuhan agar dilamar fotografer & desainer Semarang terverifikasi.",
    highlights: [
      "Galeri portofolio nyata & ulasan kolaborasi UMKM tercatat",
      "MoU kerja 1-halaman siap cetak dengan kesepakatan revisi jelas",
    ],
    ctaLabel: "Jelajahi Kreator Pintar",
    ctaHref: "/kreator-lokal?smart=1",
    icon: Palette,
  },
  {
    id: "saw",
    step: "03",
    shortLabel: "Data SAW",
    badge: "Explainable Decision",
    title: "Pilih Kreator & Pemasok Secara Objektif",
    desc: "Bandingkan harga, kecepatan, dan kualitas dengan metode Simple Additive Weighting (SAW) lengkap diagram radar & matriks.",
    highlights: [
      "Bebas perang iklan berbayar — murni kecocokan prioritas usaha",
      "Buku riwayat keputusan transparan untuk evaluasi pasokan",
    ],
    ctaLabel: "Uji Playground SAW",
    ctaHref: "#simulasi-saw",
    icon: SlidersHorizontal,
  },
] as const;

function AnimatedFigure({ value, reduced }: { value: number; reduced: boolean }) {
  const spanRef = React.useRef<HTMLSpanElement | null>(null);

  React.useEffect(() => {
    const node = spanRef.current;
    if (!node) return;
    if (reduced || value <= 0) {
      node.textContent = String(value);
      return;
    }
    const startVal = Math.max(0, Math.floor(value * 0.35));
    node.textContent = String(startVal);
    const controls = animate(startVal, value, {
      duration: 0.75,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        if (spanRef.current) {
          spanRef.current.textContent = String(Math.round(latest));
        }
      },
    });
    return () => controls.stop();
  }, [value, reduced]);

  return (
    <span ref={spanRef} className="inline-block min-w-[2ch]">
      {value}
    </span>
  );
}

export function UmkmLandingHero({
  metrics,
  workspaceHref,
  workspaceLabel = "Buka Dashboard Saya",
}: {
  metrics: UmkmHeroMetrics;
  workspaceHref?: string | null;
  workspaceLabel?: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeIdx, setActiveIdx] = React.useState(0);
  const currentLeap = UPGRADE_LEAPS[activeIdx];
  const LeapIcon = currentLeap.icon;

  return (
    <section
      aria-labelledby="umkm-hero-heading"
      className="fx-paper-grain pt-4 pb-8 lg:pt-6 lg:pb-10 border-b border-[var(--color-rule)]"
    >
      <div className="container-page">
        <div className="brutalist-stage rounded-[14px] overflow-hidden">
          {/* Top Architectural Registration Bar */}
          <div className="px-5 sm:px-8 py-2.5 border-b border-[var(--color-navy-rule)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 bg-[var(--brutal-citron)] shrink-0"
              />
              <span className="font-mono text-xs font-bold text-[var(--att-pearl)] truncate">
                Ruang Khusus UMKM &amp; Kreator Lokal Semarang
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="hidden sm:inline font-mono text-[11px] font-semibold text-[var(--color-on-navy-muted)]">
                SDG 8 · Pertumbuhan Ekonomi Lokal
              </span>
              <span className="brutalist-corner-plus shrink-0" aria-hidden="true" />
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 lg:divide-x divide-[var(--color-navy-rule)]">
            {/* Left 7 Cols: Headline, Role-Aware CTAs, & Animated KPI Ledger */}
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <h1
                  id="umkm-hero-heading"
                  className="heading-1 text-[var(--color-accent-ink)] leading-[1.08] max-w-[20ch]"
                >
                  <span className="block overflow-hidden pb-1">
                    <motion.span
                      initial={prefersReduced ? false : { y: "100%" }}
                      animate={{ y: "0%" }}
                      transition={{ duration: prefersReduced ? 0 : 0.48, ease: [0.22, 1, 0.36, 1] }}
                      className="block"
                    >
                      Buka toko digital{" "}
                      <span className="inline-block px-2.5 py-0.5 rounded-[8px] fx-citron-badge font-extrabold">
                        0% komisi,
                      </span>
                    </motion.span>
                  </span>
                  <span className="block overflow-hidden pt-0.5 pb-1">
                    <motion.span
                      initial={prefersReduced ? false : { y: "100%" }}
                      animate={{ y: "0%" }}
                      transition={{
                        duration: prefersReduced ? 0 : 0.48,
                        delay: prefersReduced ? 0 : 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="block"
                    >
                      naik kelas bareng kreator &amp; SAW.
                    </motion.span>
                  </span>
                </h1>

                <p className="body-2 text-[var(--color-on-navy-muted)] max-w-[54ch]">
                  Semua yang dibutuhkan UMKM untuk jualan online lebih profesional: etalase digital
                  10 tema + poster QR kasir, akses kreator foto &amp; kemasan Semarang, serta
                  asisten SAW untuk memilih mitra terbaik.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {workspaceHref ? (
                    <Link
                      href={workspaceHref}
                      className="btn min-h-[46px] px-5 rounded-[10px] bg-[var(--att-pearl)] text-[var(--att-midnight)] fx-offset-interactive fx-bevel-light font-bold no-underline"
                    >
                      <Storefront size={16} weight="bold" aria-hidden="true" />
                      <span>{workspaceLabel}</span>
                      <ArrowRight size={16} weight="bold" className="m-arrow" aria-hidden="true" />
                    </Link>
                  ) : (
                    <>
                      <Link
                        href="/daftar?peran=UMKM"
                        className="btn min-h-[46px] px-5 rounded-[10px] bg-[var(--att-pearl)] text-[var(--att-midnight)] fx-offset-interactive fx-bevel-light font-bold no-underline"
                      >
                        <span>Buka Toko Gratis</span>
                        <ArrowRight size={16} weight="bold" className="m-arrow" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/daftar?peran=KREATOR"
                        className="btn min-h-[46px] px-4 rounded-[10px] fx-glass-sheen text-[var(--color-on-navy)] hover:bg-[var(--color-navy-surface-2)] font-semibold no-underline"
                      >
                        <Palette size={16} weight="bold" aria-hidden="true" />
                        <span>Gabung Kreator</span>
                      </Link>
                      <Link
                        href="/masuk"
                        className="btn min-h-[46px] px-4 rounded-[10px] fx-glass-sheen text-[var(--color-on-navy)] hover:bg-[var(--color-navy-surface-2)] font-semibold no-underline"
                      >
                        <span>Akun Demo</span>
                      </Link>
                    </>
                  )}

                  <Link
                    href="#apa-yang-ditawarkan"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[var(--att-rose)] hover:underline no-underline"
                  >
                    <Sparkle size={14} weight="fill" aria-hidden="true" />
                    <span>Lihat Semua Fasilitas UMKM</span>
                  </Link>
                </div>
              </div>

              <dl className="grid grid-cols-3 rounded-[10px] fx-inner-well-dark divide-x divide-[var(--color-navy-rule)] overflow-hidden">
                <div className="p-3.5">
                  <div className="flex items-center justify-between gap-1">
                    <dt className="text-[11px] sm:text-xs font-medium text-[var(--color-on-navy-muted)] truncate">
                      Gerai UMKM Aktif
                    </dt>
                    <ArrowUpRight size={12} weight="bold" className="text-[var(--att-rose)] shrink-0" aria-hidden="true" />
                  </div>
                  <dd className="title-1 font-mono font-extrabold num text-[var(--color-accent-ink)] mt-1">
                    <AnimatedFigure value={metrics.umkmCount} reduced={prefersReduced} />
                  </dd>
                </div>

                <div className="p-3.5">
                  <div className="flex items-center justify-between gap-1">
                    <dt className="text-[11px] sm:text-xs font-medium text-[var(--color-on-navy-muted)] truncate">
                      Kreator Terverifikasi
                    </dt>
                    <ArrowUpRight size={12} weight="bold" className="text-[var(--att-rose)] shrink-0" aria-hidden="true" />
                  </div>
                  <dd className="title-1 font-mono font-extrabold num text-[var(--att-rose)] mt-1">
                    <AnimatedFigure value={metrics.kreatorCount} reduced={prefersReduced} />
                  </dd>
                </div>

                <div className="p-3.5">
                  <div className="flex items-center justify-between gap-1">
                    <dt className="text-[11px] sm:text-xs font-medium text-[var(--color-on-navy-muted)] truncate">
                      Keputusan SAW
                    </dt>
                    <ArrowUpRight size={12} weight="bold" className="text-[var(--att-rose)] shrink-0" aria-hidden="true" />
                  </div>
                  <dd className="title-1 font-mono font-extrabold num text-[var(--color-accent-ink)] mt-1">
                    <AnimatedFigure value={metrics.keputusanCount} reduced={prefersReduced} />
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right 5 Cols: Interactive 3-Leap Ecosystem Preview Card */}
            <div className="lg:col-span-5 p-5 sm:p-6 lg:p-7 flex flex-col justify-center bg-[var(--color-navy-surface)]/45 border-t lg:border-t-0 border-[var(--color-navy-rule)]">
              <div className="brutalist-card rounded-[12px] p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--color-muted)]">
                    Peta 3 Lompatan Naik Kelas
                  </span>
                  <span className="font-mono text-xs font-bold num text-[var(--color-accent)]">
                    {currentLeap.step} / 03
                  </span>
                </div>

                {/* Segmented Leap Switcher with layoutId */}
                <div
                  role="tablist"
                  aria-label="Tahapan ekosistem UMKM"
                  className="grid grid-cols-3 gap-1.5 p-1 rounded-[10px] fx-inner-well"
                >
                  {UPGRADE_LEAPS.map((leap, idx) => {
                    const active = idx === activeIdx;
                    return (
                      <button
                        key={leap.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveIdx(idx)}
                        className={cn(
                          "relative min-h-[36px] px-2 py-1 rounded-[8px] text-xs font-bold cursor-pointer transition-colors",
                          active
                            ? "text-[var(--color-accent-ink)]"
                            : "text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId={prefersReduced ? undefined : "umkm-hero-leap-tab"}
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                            className="absolute inset-0 rounded-[8px] bg-[var(--color-accent)]"
                          />
                        )}
                        <span className="relative z-10 truncate">{leap.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={currentLeap.id}
                    initial={prefersReduced ? false : { opacity: 0.92, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0.92, y: -4 }}
                    transition={{ duration: prefersReduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[var(--color-rule)] fx-bevel-light bg-[var(--color-accent-subtle)] text-[var(--color-accent)]">
                        <LeapIcon size={22} weight="duotone" aria-hidden="true" />
                      </span>
                      <div className="space-y-1 min-w-0">
                        <span className="inline-block px-2 py-0.5 rounded-full bg-[var(--color-success-subtle)] text-[var(--color-success)] text-[11px] font-bold">
                          {currentLeap.badge}
                        </span>
                        <h2 className="title-2 text-[var(--color-ink)]">{currentLeap.title}</h2>
                      </div>
                    </div>

                    <p className="body-6 text-[var(--color-ink-2)]">{currentLeap.desc}</p>

                    <ul className="space-y-1.5 pt-1">
                      {currentLeap.highlights.map((hl) => (
                        <li
                          key={hl}
                          className="flex items-start gap-2 caption-4 text-[var(--color-ink)]"
                        >
                          <CheckCircle
                            size={14}
                            weight="fill"
                            aria-hidden="true"
                            className="text-[var(--color-success)] shrink-0 mt-0.5"
                          />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-2 border-t border-[var(--color-rule)] flex items-center justify-between gap-2">
                      <Link
                        href={currentLeap.ctaHref}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-accent)] no-underline hover:underline"
                      >
                        <span>{currentLeap.ctaLabel}</span>
                        <ArrowRight size={14} weight="bold" className="m-arrow" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/kreator-lokal"
                        className="caption-4 font-semibold text-[var(--color-muted)] hover:text-[var(--color-ink)] no-underline"
                      >
                        Galeri Kreator →
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
