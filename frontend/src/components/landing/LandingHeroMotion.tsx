"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  animate,
  motion,
  useReducedMotion,
} from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  BowlFood,
  Camera,
  CaretLeft,
  CaretRight,
  CheckCircle,
  Coffee,
  Cookie,
  Drop,
  Gift,
  PaintBrush,
  SlidersHorizontal,
  TShirt,
} from "@phosphor-icons/react";

interface HeroMetrics {
  umkmCount: number;
  kreatorCount: number;
  keputusanCount: number;
}

const SPOTLIGHT_STORES = [
  {
    slug: "kopi-roti-senja",
    name: "Kedai Kopi & Roti Senja",
    district: "Kec. Tembalang",
    priceLabel: "Mulai Rp 18.000",
    photo: "/images/hero-umkm-kopi.jpg",
    alt: "Meja penyajian Kedai Kopi dan Roti Senja dengan es kopi susu gula aren serta croissant segar",
    tag: "Sorotan Kuliner",
  },
  {
    slug: "lumpia-bu-tini",
    name: "Lumpia Gang Lombok Bu Tini",
    district: "Semarang Tengah",
    priceLabel: "Mulai Rp 52.000",
    photo: "/images/umkm-lumpia-semarang.jpg",
    alt: "Lumpia goreng dan basah Gang Lombok Semarang berisi rebung udang dengan saus bawang",
    tag: "Oleh-Oleh Asli",
  },
  {
    slug: "lurik-kebaya-srikandi",
    name: "Lurik & Kebaya Harian Srikandi",
    district: "Kec. Banyumanik",
    priceLabel: "Mulai Rp 160.000",
    photo: "/images/umkm-kebaya-bordir.jpg",
    alt: "Kebaya encim bordir halus dan kain lurik tenun tangan di meja kerja jahit Srikandi",
    tag: "Wastra Pilihan",
  },
] as const;

const QUICK_CATEGORIES = [
  {
    label: "Kuliner & Lauk",
    href: "/etalase?kategori=kuliner",
    icon: BowlFood,
    tint: "bg-[var(--color-accent-subtle)] text-[var(--color-accent)]",
  },
  {
    label: "Kopi & Minuman",
    href: "/etalase?kategori=minuman-kopi",
    icon: Coffee,
    tint: "bg-[var(--color-craft-subtle)] text-[var(--color-craft)]",
  },
  {
    label: "Kue & Roti",
    href: "/etalase?q=roti",
    icon: Cookie,
    tint: "bg-[var(--color-amber-subtle)] text-[var(--color-amber)]",
  },
  {
    label: "Jamu & Rempah",
    href: "/etalase?q=jamu",
    icon: Drop,
    tint: "bg-[var(--color-success-subtle)] text-[var(--color-success)]",
  },
  {
    label: "Batik & Wastra",
    href: "/etalase?kategori=fashion-wastra",
    icon: TShirt,
    tint: "bg-[var(--color-craft-subtle)] text-[var(--color-craft)]",
  },
  {
    label: "Kriya & Kado",
    href: "/etalase?kategori=kriya-kerajinan",
    icon: Gift,
    tint: "bg-[var(--color-accent-subtle)] text-[var(--color-accent)]",
  },
  {
    label: "Foto Produk",
    href: "/kreator-lokal",
    icon: Camera,
    tint: "bg-[var(--color-paper-2)] text-[var(--att-ultra)]",
  },
  {
    label: "Desain Kemasan",
    href: "/kreator-lokal",
    icon: PaintBrush,
    tint: "bg-[var(--color-error-subtle)] text-[var(--color-error)]",
  },
];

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
      duration: 0.85,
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

export function LandingHeroMotion({ metrics }: { metrics: HeroMetrics }) {
  const prefersReduced = Boolean(useReducedMotion());
  const [slideIdx, setSlideIdx] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (prefersReduced || paused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SPOTLIGHT_STORES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [prefersReduced, paused]);

  const currentStore = SPOTLIGHT_STORES[slideIdx];

  return (
    <section
      aria-labelledby="hero-heading"
      className="fx-paper-grain pt-4 pb-6 lg:pt-6 lg:pb-8 border-b border-[var(--color-rule)]"
    >
      <div className="container-page space-y-4">
        {/* Brutalist Architectural Stage + Tactile Figma Surfaces */}
        <div className="brutalist-stage rounded-[14px] overflow-hidden">
          {/* Top Architectural Registration Bar */}
          <div className="px-5 sm:px-8 py-2.5 border-b border-[var(--color-navy-rule)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 bg-[var(--brutal-citron)] shrink-0"
              />
              <span className="font-mono text-xs font-bold text-[var(--att-pearl)] truncate">
                Katalog Terkurasi UMKM &amp; Kreator Semarang / 0% Komisi
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0 text-[var(--att-rose)]">
              <span className="hidden sm:inline font-mono text-[11px] font-semibold text-[var(--color-on-navy-muted)]">
                Ekosistem Terverifikasi
              </span>
              <span className="brutalist-corner-plus" aria-hidden="true" />
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 lg:divide-x divide-[var(--color-navy-rule)]">
            {/* Left 7 Cols: High-Contrast Brutalist Typographic Grid + Beveled Controls */}
            <div className="lg:col-span-7 p-5 sm:p-7 lg:px-8 lg:py-7 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <h1
                  id="hero-heading"
                  className="heading-1 text-[var(--color-accent-ink)] max-w-[19ch]"
                >
                  <span className="block overflow-hidden pb-1">
                    <motion.span
                      initial={prefersReduced ? false : { y: "100%" }}
                      animate={{ y: "0%" }}
                      transition={{
                        duration: prefersReduced ? 0 : 0.5,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="block"
                    >
                      Belanja produk tetangga,
                    </motion.span>
                  </span>
                  <span className="block overflow-hidden pt-1 pb-1">
                    <motion.span
                      initial={prefersReduced ? false : { y: "100%" }}
                      animate={{ y: "0%" }}
                      transition={{
                        duration: prefersReduced ? 0 : 0.5,
                        delay: prefersReduced ? 0 : 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="inline-block px-2.5 py-0.5 rounded-[8px] fx-citron-badge font-extrabold"
                    >
                      0% potongan komisi.
                    </motion.span>
                  </span>
                </h1>

                <motion.p
                  initial={prefersReduced ? false : { opacity: 0.92, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReduced ? 0 : 0.4,
                    delay: prefersReduced ? 0 : 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="body-2 text-[var(--color-on-navy-muted)] max-w-[46ch]"
                >
                  Pesan kuliner dan kriya langsung via WhatsApp pemilik usaha, plus pilih mitra lokal secara objektif.
                </motion.p>

                <motion.div
                  initial={prefersReduced ? false : { opacity: 0.92, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReduced ? 0 : 0.4,
                    delay: prefersReduced ? 0 : 0.14,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="flex flex-wrap items-center gap-3 pt-0.5"
                >
                  <Link
                    href="/etalase"
                    className="btn min-h-[46px] px-5 rounded-[10px] bg-[var(--att-pearl)] text-[var(--att-midnight)] fx-offset-interactive fx-bevel-light font-bold no-underline"
                  >
                    <span>Mulai Belanja</span>
                    <ArrowRight size={16} weight="bold" className="m-arrow" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/#simulasi-saw"
                    className="btn min-h-[46px] px-4 rounded-[10px] fx-glass-sheen text-[var(--color-on-navy)] hover:bg-[var(--color-navy-surface-2)] font-semibold no-underline"
                  >
                    <SlidersHorizontal size={16} weight="bold" aria-hidden="true" />
                    <span>Asisten Pilih Mitra</span>
                  </Link>
                </motion.div>
              </div>

              {/* DEVORA-Inspired 1px-Divided Recessed KPI Ledger */}
              <dl className="grid grid-cols-3 rounded-[10px] fx-inner-well-dark divide-x divide-[var(--color-navy-rule)] overflow-hidden">
                <div className="p-3 sm:p-3.5">
                  <div className="flex items-center justify-between gap-1">
                    <dt className="text-[11px] sm:text-xs font-medium text-[var(--color-on-navy-muted)] truncate">
                      Gerai Aktif
                    </dt>
                    <ArrowUpRight
                      size={12}
                      weight="bold"
                      aria-hidden="true"
                      className="text-[var(--att-rose)] shrink-0"
                    />
                  </div>
                  <dd className="title-1 font-mono font-extrabold num text-[var(--color-accent-ink)] mt-1">
                    <AnimatedFigure value={metrics.umkmCount} reduced={prefersReduced} />
                  </dd>
                </div>

                <div className="p-3 sm:p-3.5">
                  <div className="flex items-center justify-between gap-1">
                    <dt className="text-[11px] sm:text-xs font-medium text-[var(--color-on-navy-muted)] truncate">
                      Kreator
                    </dt>
                    <ArrowUpRight
                      size={12}
                      weight="bold"
                      aria-hidden="true"
                      className="text-[var(--att-rose)] shrink-0"
                    />
                  </div>
                  <dd className="title-1 font-mono font-extrabold num text-[var(--att-rose)] mt-1">
                    <AnimatedFigure value={metrics.kreatorCount} reduced={prefersReduced} />
                  </dd>
                </div>

                <div className="p-3 sm:p-3.5">
                  <div className="flex items-center justify-between gap-1">
                    <dt className="text-[11px] sm:text-xs font-medium text-[var(--color-on-navy-muted)] truncate">
                      Rekomendasi
                    </dt>
                    <ArrowUpRight
                      size={12}
                      weight="bold"
                      aria-hidden="true"
                      className="text-[var(--att-rose)] shrink-0"
                    />
                  </div>
                  <dd className="title-1 font-mono font-extrabold num text-[var(--color-accent-ink)] mt-1">
                    <AnimatedFigure value={metrics.keputusanCount} reduced={prefersReduced} />
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right 5 Cols: Tactile Brutalist Spotlight Module */}
            <div
              className="lg:col-span-5 p-5 sm:p-6 lg:p-7 flex flex-col justify-center bg-[var(--color-navy-surface)]/45 border-t lg:border-t-0 border-[var(--color-navy-rule)]"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onFocusCapture={() => setPaused(true)}
              onBlurCapture={() => setPaused(false)}
            >
              <div
                data-kind="product"
                className="brutalist-card rounded-[12px] p-2.5 space-y-2.5"
              >
                <div className="relative card-media-frame aspect-[16/10] rounded-[8px] border border-[var(--brutal-ink-line)]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={currentStore.slug}
                      initial={prefersReduced ? false : { opacity: 0.68 }}
                      animate={{ opacity: 1 }}
                      exit={prefersReduced ? undefined : { opacity: 0.68 }}
                      transition={{ duration: prefersReduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={currentStore.photo}
                        alt={currentStore.alt}
                        fill
                        priority
                        loading="eager"
                        fetchPriority="high"
                        sizes="(min-width: 1024px) 38vw, 100vw"
                        className="object-cover"
                      />
                    </motion.div>
                  </AnimatePresence>

                  {/* Crisp Glass-Sheen Verified Badge */}
                  <span className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] fx-glass-sheen-light text-[var(--color-ink)] text-xs font-bold">
                    <CheckCircle
                      size={14}
                      weight="fill"
                      aria-hidden="true"
                      className="text-[var(--color-success)] shrink-0"
                    />
                    <span>{currentStore.tag}</span>
                  </span>

                  {/* Frosted Architectural Frame Switcher Controls */}
                  <div className="absolute bottom-2.5 right-2.5 z-10 flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="Gerai sorotan sebelumnya"
                      onClick={() =>
                        setSlideIdx(
                          (prev) => (prev - 1 + SPOTLIGHT_STORES.length) % SPOTLIGHT_STORES.length
                        )
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] fx-glass-sheen text-[var(--color-accent-ink)] hover:bg-[var(--color-accent)] transition-colors cursor-pointer"
                    >
                      <CaretLeft size={14} weight="bold" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Gerai sorotan berikutnya"
                      onClick={() =>
                        setSlideIdx((prev) => (prev + 1) % SPOTLIGHT_STORES.length)
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] fx-glass-sheen text-[var(--color-accent-ink)] hover:bg-[var(--color-accent)] transition-colors cursor-pointer"
                    >
                      <CaretRight size={14} weight="bold" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Hairline Divided Metadata Row */}
                <Link
                  href={`/etalase/${currentStore.slug}`}
                  className="group px-2 py-1.5 flex items-center justify-between gap-3 border-b border-[var(--color-rule)] no-underline"
                >
                  <div className="min-w-0">
                    <p className="body-4 font-bold text-[var(--color-ink)] truncate">
                      {currentStore.name}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-[var(--color-muted)] mt-0.5">
                      <span className="truncate">{currentStore.district}</span>
                      <span className="h-3 w-px bg-[var(--color-rule-2)] shrink-0" aria-hidden="true" />
                      <span className="font-mono font-semibold num text-[var(--color-ink-2)] shrink-0">
                        {currentStore.priceLabel}
                      </span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[7px] fx-bevel-light text-xs font-bold text-[var(--color-accent)] shrink-0">
                    <span>Cek Toko</span>
                    <ArrowUpRight size={13} weight="bold" className="m-arrow" aria-hidden="true" />
                  </span>
                </Link>

                {/* Recessed Inner-Well Slide Progress Track */}
                <div className="px-2.5 py-1.5 rounded-[8px] fx-inner-well flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    {SPOTLIGHT_STORES.map((st, idx) => {
                      const active = idx === slideIdx;
                      return (
                        <button
                          key={st.slug}
                          type="button"
                          aria-label={`Tampilkan ${st.name}`}
                          aria-pressed={active}
                          onClick={() => setSlideIdx(idx)}
                          className="relative h-2.5 w-7 rounded-[4px] bg-[var(--color-paper-elevated)] border border-[var(--color-rule)] overflow-hidden cursor-pointer"
                        >
                          {active ? (
                            <motion.span
                              layoutId={prefersReduced ? undefined : "hero-spotlight-dot"}
                              transition={{
                                duration: prefersReduced ? 0 : 0.22,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className="absolute inset-0 bg-[var(--color-accent)]"
                            />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[11px] font-mono font-bold num text-[var(--color-ink-2)]">
                    0{slideIdx + 1} / 0{SPOTLIGHT_STORES.length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 8-Item Brutalist Offset Quick Category Tiles (Indexed 01–08) */}
        <div
          aria-label="Kategori belanja dan jasa cepat"
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 sm:gap-3"
        >
          {QUICK_CATEGORIES.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.label}
                href={cat.href}
                className="group fx-offset-interactive rounded-[10px] p-2.5 sm:p-3 flex flex-col justify-between gap-2.5 no-underline h-full"
              >
                <div className="flex items-start justify-between gap-1.5 w-full">
                  <span className="font-mono text-[10px] font-bold num text-[var(--color-muted)]">
                    0{idx + 1}
                  </span>
                  <ArrowUpRight
                    size={12}
                    weight="bold"
                    aria-hidden="true"
                    className="text-[var(--color-accent)] opacity-70 group-hover:opacity-100 transition-opacity shrink-0"
                  />
                </div>
                <div className="flex flex-col items-center text-center gap-2">
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--color-rule)] fx-bevel-light ${cat.tint}`}
                  >
                    <Icon size={19} weight="duotone" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold text-[var(--color-ink)] leading-tight line-clamp-2">
                    {cat.label}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
