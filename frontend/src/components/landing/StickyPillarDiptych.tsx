"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowRight,
  CheckCircle,
  Package,
  QrCode,
  SlidersHorizontal,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

const PILLARS = [
  {
    id: "pilar-1",
    number: "01",
    title: "Katalog warung & QR meja kasir",
    summary:
      "Warung kuliner, kedai kopi, dan pengrajin memiliki katalog daring yang langsung terbuka lewat pindai QR di meja kasir atau tautan WhatsApp.",
    point: "Tanpa keranjang rumit dan Rp 0 potongan komisi.",
    icon: QrCode,
  },
  {
    id: "pilar-2",
    number: "02",
    title: "Kolaborasi fotografer & desainer sekitar",
    summary:
      "Desainer kemasan dan fotografer produk lokal disaring sesuai jadwal tenggat, lalu dibandingkan objektif berdasarkan tarif, ulasan, dan gaya karya.",
    point: "Persentase kecocokan tampil terbuka dan dapat diaudit.",
    icon: SlidersHorizontal,
  },
  {
    id: "pilar-3",
    number: "03",
    title: "Bandingkan pemasok & hitung stok harian",
    summary:
      "Metode SAW yang sama membantu memilih pemasok bahan baku terbaik, dilengkapi kalkulator porsi harian agar dagangan tidak kurang atau terbuang.",
    point: "Keputusan akhir sepenuhnya di tangan pemilik usaha.",
    icon: Package,
  },
];

const STOCK_SCENARIOS = [
  { label: "Hari Biasa", demand: 48, prep: 36, status: "Stok Seimbang" },
  { label: "Akhir Pekan", demand: 60, prep: 48, status: "Siapkan +12 Porsi" },
  { label: "Promo / Libur", demand: 72, prep: 60, status: "Siaga Ramai" },
];

export function StickyPillarDiptych() {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [stockIdx, setStockIdx] = React.useState(1);
  const sectionRef = React.useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (prefersReduced) return;
    if (latest < 0.34) setActiveIndex(0);
    else if (latest < 0.68) setActiveIndex(1);
    else setActiveIndex(2);
  });

  const currentStock = STOCK_SCENARIOS[stockIdx];

  return (
    <section
      ref={sectionRef}
      aria-labelledby="pillars-heading"
      className={cn(
        "bg-studio-indigo text-[var(--color-on-navy)] relative",
        prefersReduced ? "py-18 lg:py-24" : "py-18 lg:py-0 lg:min-h-[175dvh]"
      )}
    >
      <div
        className={cn(
          "container-page",
          !prefersReduced && "lg:sticky lg:top-[84px] lg:py-16"
        )}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left 5 Cols: Chapter Controls on Deep Maritime Indigo */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="space-y-2.5">
              <p className="caption-4 text-[var(--color-navy-gold)] font-semibold">
                Tiga pilar operasional dalam satu ekosistem
              </p>
              <h2 id="pillars-heading" className="heading-2 text-[var(--color-on-navy)]">
                Dirancang praktis untuk keseharian pemilik usaha
              </h2>
              <p className="body-6 text-[var(--color-on-navy-muted)] max-w-[46ch]">
                Geser halaman atau pilih bab di bawah untuk melihat cara kerja katalog QR, kurasi
                kreator, hingga persiapan stok esok hari.
              </p>
            </div>

            <ol
              aria-label="Tiga pilar kapabilitas Pasar Lokal Pintar"
              className="flex flex-col divide-y divide-[var(--color-navy-rule)] border-y border-[var(--color-navy-rule)]"
            >
              {PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                const active = activeIndex === idx;
                return (
                  <li key={pillar.id} className="relative">
                    {active && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : "diptych-active-rail"}
                        transition={{ duration: prefersReduced ? 0 : 0.26, ease: [0.2, 0.8, 0.2, 1] }}
                        aria-hidden="true"
                        className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full bg-[var(--color-navy-gold)]"
                      />
                    )}
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setActiveIndex(idx)}
                      className={cn(
                        "w-full text-left py-4 pl-4 pr-2 flex items-start gap-3.5 cursor-pointer transition-opacity duration-[var(--dur-in)]",
                        active ? "opacity-100" : "opacity-65 hover:opacity-95"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border transition-colors",
                          active
                            ? "fx-glass-sheen border-[var(--color-navy-gold)] text-[var(--color-navy-gold)]"
                            : "border-[var(--color-navy-rule)] bg-[var(--color-navy-surface)] text-[var(--color-on-navy-muted)]"
                        )}
                      >
                        <Icon size={19} weight={active ? "fill" : "regular"} aria-hidden="true" />
                      </span>
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[var(--color-navy-gold)]">
                            {pillar.number}
                          </span>
                          <h3 className="title-3 text-[var(--color-on-navy)]">{pillar.title}</h3>
                        </div>
                        <p className="body-6 text-[var(--color-on-navy-muted)]">{pillar.summary}</p>
                        {active && (
                          <p className="caption-4 text-[var(--color-navy-gold)] font-medium pt-0.5">
                            {pillar.point}
                          </p>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="pt-1">
              <Link
                href="/etalase"
                className="inline-flex items-center gap-2 body-4 text-[var(--color-navy-gold)] no-underline"
              >
                <span className="link-draw">Lihat contoh etalase terverifikasi</span>
                <ArrowRight size={16} weight="bold" className="m-arrow" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right 7 Cols: Pinned Software Window Stage (Signature Moment A) */}
          <div className="lg:col-span-7">
            <div
              data-kind="product"
              className="rounded-[14px] border border-[var(--halo-stage-border)] fx-inner-well-dark p-5 sm:p-7 min-h-[430px] flex flex-col justify-between"
            >
              <AnimatePresence mode="wait" initial={false}>
                {activeIndex === 0 && (
                  <motion.div
                    key="stage-01"
                    initial={prefersReduced ? false : { opacity: 0, y: 10, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.985 }}
                    transition={{ duration: prefersReduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-navy-rule)] pb-4">
                      <div>
                        <span className="font-mono text-xs text-[var(--color-navy-gold)] font-semibold">
                          01 / ETALASE &amp; QR KASIR
                        </span>
                        <p className="title-1 text-[var(--color-on-navy)] mt-0.5">
                          Kedai Kopi dan Roti Senja
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[8px] fx-glass-sheen caption-4 text-[var(--color-navy-gold)] font-semibold">
                        <CheckCircle size={14} weight="fill" aria-hidden="true" />
                        <span>Terverifikasi Kurator</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                      <div className="sm:col-span-5 flex flex-col items-center justify-center p-5 rounded-[10px] brutalist-card gap-2.5">
                        <QRCodeSVG
                          value="https://pasarlokalpintar.id/etalase/kopi-roti-senja"
                          size={132}
                          bgColor="transparent"
                          fgColor="currentColor"
                          level="M"
                        />
                        <span className="font-mono text-xs font-semibold text-[var(--color-ink-2)]">
                          Pindai di meja kasir
                        </span>
                      </div>

                      <dl className="sm:col-span-7 divide-y divide-[var(--color-navy-rule)]">
                        <div className="pb-3.5">
                          <dt className="caption-4 text-[var(--color-on-navy-muted)]">
                            Tautan Publik Siap Bagikan
                          </dt>
                          <dd className="body-4 font-mono text-[var(--color-on-navy)] mt-1 truncate">
                            pasarlokalpintar.id/etalase/kopi-roti-senja
                          </dd>
                        </div>
                        <div className="py-3.5 grid grid-cols-2 gap-4">
                          <div>
                            <dt className="caption-4 text-[var(--color-on-navy-muted)]">
                              Jalur Pesanan
                            </dt>
                            <dd className="body-4 text-[var(--color-on-navy)] mt-1">
                              WhatsApp Langsung
                            </dd>
                          </div>
                          <div>
                            <dt className="caption-4 text-[var(--color-on-navy-muted)]">
                              Potongan Platform
                            </dt>
                            <dd className="body-4 font-mono num text-[var(--color-navy-gold)] mt-1">
                              Rp 0 (0%)
                            </dd>
                          </div>
                        </div>
                        <div className="pt-3.5">
                          <dt className="caption-4 text-[var(--color-on-navy-muted)]">
                            Manfaat Harian
                          </dt>
                          <dd className="body-6 text-[var(--color-on-navy)] mt-1">
                            Poster QR A5 dapat langsung dicetak dari ruang kerja UMKM tanpa aplikasi
                            desain tambahan.
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </motion.div>
                )}

                {activeIndex === 1 && (
                  <motion.div
                    key="stage-02"
                    initial={prefersReduced ? false : { opacity: 0, y: 10, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.985 }}
                    transition={{ duration: prefersReduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-5"
                  >
                    <div className="relative aspect-[16/9] rounded-[8px] overflow-hidden border border-[var(--color-navy-rule)]">
                      <Image
                        src="/images/creator-studio-session.jpg"
                        alt="Kreator lokal menata mug keramik dan kain tenun di depan kamera studio dengan pencahayaan alami"
                        fill
                        sizes="(min-width: 1024px) 54vw, 100vw"
                        className="object-cover"
                      />
                    </div>

                    <div className="divide-y divide-[var(--color-navy-rule)] border-t border-[var(--color-navy-rule)] pt-1">
                      <div className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="body-4 text-[var(--color-on-navy)]">
                            #1 Studio Karsa Rina, Fotografi Menu
                          </p>
                          <p className="caption-4 text-[var(--color-on-navy-muted)] num">
                            Rp 180.000, selesai 3 hari, ulasan 4.8/5
                          </p>
                        </div>
                        <span className="px-3 py-1 rounded-[var(--radius-pill)] bg-[var(--color-navy-surface-2)] text-[var(--color-navy-gold)] font-mono text-xs font-semibold num shrink-0">
                          89% cocok (0.892)
                        </span>
                      </div>

                      <div className="pt-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="body-4 text-[var(--color-on-navy)]">
                            #2 Bima Lensa Produk, Katalog Bersih
                          </p>
                          <p className="caption-4 text-[var(--color-on-navy-muted)] num">
                            Rp 240.000, selesai 2 hari, ulasan 4.9/5
                          </p>
                        </div>
                        <span className="font-mono text-xs text-[var(--color-on-navy-muted)] num shrink-0">
                          85% cocok (0.850)
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeIndex === 2 && (
                  <motion.div
                    key="stage-03"
                    initial={prefersReduced ? false : { opacity: 0, y: 10, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.985 }}
                    transition={{ duration: prefersReduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center border-b border-[var(--color-navy-rule)] pb-4">
                      <div className="sm:col-span-5 relative aspect-[16/10] rounded-[8px] overflow-hidden border border-[var(--color-navy-rule)]">
                        <Image
                          src="/images/creator-packaging-design.jpg"
                          alt="Meja kerja desainer kemasan berisi contoh pouch kraft, pita tenun, dan sketsa tata letak"
                          fill
                          sizes="(min-width: 1024px) 24vw, 100vw"
                          className="object-cover"
                        />
                      </div>
                      <div className="sm:col-span-7 space-y-2">
                        <span className="font-mono text-xs text-[var(--color-navy-gold)] font-semibold">
                          03 / KALKULATOR STOK HARIAN
                        </span>
                        <p className="title-2 text-[var(--color-on-navy)]">
                          Es Kopi Susu Aren (Sisa hari ini: 12 porsi)
                        </p>
                        <div
                          role="group"
                          aria-label="Pilih skenario penjualan besok"
                          className="inline-flex flex-wrap gap-1.5 p-1 rounded-[10px] fx-inner-well-dark pt-1"
                        >
                          {STOCK_SCENARIOS.map((sc, idx) => (
                            <button
                              key={sc.label}
                              type="button"
                              aria-pressed={stockIdx === idx}
                              onClick={() => setStockIdx(idx)}
                              className={cn(
                                "min-h-[34px] px-3 rounded-[7px] text-xs font-medium cursor-pointer transition-colors",
                                stockIdx === idx
                                  ? "fx-bevel-light text-[var(--color-ink)] font-bold"
                                  : "text-[var(--color-on-navy-muted)] hover:text-[var(--color-on-navy)]"
                              )}
                            >
                              {sc.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 border-b border-[var(--color-navy-rule)] pb-4">
                      <div>
                        <span className="caption-4 text-[var(--color-on-navy-muted)] block">
                          Perkiraan Laku
                        </span>
                        <span className="heading-4 font-mono num text-[var(--color-on-navy)]">
                          {currentStock.demand} porsi
                        </span>
                      </div>
                      <div className="border-l border-[var(--color-navy-rule)] pl-3">
                        <span className="caption-4 text-[var(--color-on-navy-muted)] block">
                          Siapkan Baru
                        </span>
                        <span className="heading-4 font-mono num text-[var(--color-navy-gold)]">
                          {currentStock.prep} porsi
                        </span>
                      </div>
                      <div className="border-l border-[var(--color-navy-rule)] pl-3">
                        <span className="caption-4 text-[var(--color-on-navy-muted)] block">
                          Rekomendasi
                        </span>
                        <span className="body-4 text-[var(--color-on-navy)] mt-1 block">
                          {currentStock.status}
                        </span>
                      </div>
                    </div>

                    {/* GPU scaleX Comparison Bar (zero width reflow) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-[var(--color-on-navy-muted)] num">
                        <span>Kapasitas persiapan harian</span>
                        <span>{Math.round((currentStock.prep / 72) * 100)}% dari puncak libur</span>
                      </div>
                      <div className="h-3 w-full rounded-[6px] fx-inner-well-dark p-0.5 overflow-hidden">
                        <motion.div
                          initial={false}
                          animate={{ scaleX: currentStock.prep / 72 }}
                          transition={{
                            duration: prefersReduced ? 0 : 0.34,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          style={{ transformOrigin: "left" }}
                          className="h-full w-full rounded-[4px] bg-[var(--color-navy-gold)]"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Stage Footer Progress Dots (Recessed Inner-Well Track) */}
              <div className="pt-5 mt-5 border-t border-[var(--color-navy-rule)] flex items-center justify-between gap-3">
                <span className="caption-4 text-[var(--color-on-navy-muted)] font-mono num">
                  Bab 0{activeIndex + 1} dari 03
                </span>
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-[8px] fx-inner-well-dark">
                  {PILLARS.map((p, i) => (
                    <button
                      key={p.id}
                      type="button"
                      aria-label={`Tampilkan ${p.title}`}
                      onClick={() => setActiveIndex(i)}
                      className={cn(
                        "h-2 rounded-[4px] transition-colors cursor-pointer",
                        activeIndex === i
                          ? "w-7 bg-[var(--color-navy-gold)]"
                          : "w-2.5 bg-[var(--color-navy-rule)] hover:bg-[var(--color-on-navy-muted)]"
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
