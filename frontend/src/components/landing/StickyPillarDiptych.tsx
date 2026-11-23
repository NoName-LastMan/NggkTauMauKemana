"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import { QrCode, SlidersHorizontal, Package, ArrowUpRight, CheckCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const PILLARS = [
  {
    id: "pilar-1",
    number: "01",
    title: "Katalog warung & QR meja kasir",
    summary:
      "Warung kuliner, kedai kopi, dan pengrajin punya katalog daring yang mudah dibuka warga sekitar lewat tautan WhatsApp atau QR di meja kasir.",
    point: "Tanpa keranjang rumit dan tanpa potongan biaya platform.",
    icon: QrCode,
  },
  {
    id: "pilar-2",
    number: "02",
    title: "Cari fotografer & desainer sekitar",
    summary:
      "Desainer kemasan, fotografer produk, dan pembuat konten lokal disaring dulu sesuai jadwal tenggat, lalu dibandingkan dari tarif, ulasan, dan gaya karya.",
    point: "Persentase kecocokan tampil terbuka dan rumusnya bisa diperiksa kapan saja.",
    icon: SlidersHorizontal,
  },
  {
    id: "pilar-3",
    number: "03",
    title: "Bandingkan pemasok & hitung stok",
    summary:
      "Perbandingan yang sama dipakai untuk memilih pemasok bahan baku, dilengkapi hitung cepat persiapan stok harian agar dagangan tidak kurang atau tersisa banyak.",
    point: "Sistem hanya membantu menghitung, keputusan akhir tetap di pemilik usaha.",
    icon: Package,
  },
];

const STOCK_SCENARIOS = [
  { label: "Hari Biasa", factor: 1.0, demand: 48, prep: 36, status: "Seimbang" },
  { label: "Akhir Pekan", factor: 1.25, demand: 60, prep: 48, status: "Siapkan +12" },
  { label: "Promo / Libur", factor: 1.5, demand: 72, prep: 60, status: "Siaga Ramai" },
];

export function StickyPillarDiptych() {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [stockIdx, setStockIdx] = React.useState(1);
  const chapterRefs = React.useRef<Array<HTMLDivElement | null>>([]);

  React.useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.chapterIndex);
            if (!Number.isNaN(idx)) setActiveIndex(idx);
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.1 }
    );

    chapterRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const currentStock = STOCK_SCENARIOS[stockIdx];

  return (
    <section aria-labelledby="pillars-heading" className="py-20 lg:py-28 bg-studio-clean">
      <div className="container-page">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Sticky left narrative column synced to right chapters */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-6">
            <div className="space-y-2.5">
              <h2 id="pillars-heading" className="heading-2 text-[var(--color-ink)]">
                Tiga hal utama yang <span className="text-[var(--color-accent)]">membantu</span>{" "}
                usaha sehari hari
              </h2>
              <p className="body-3 text-[var(--color-ink-2)] max-w-[44ch]">
                Semua dirancang dengan bahasa sederhana agar pemilik warung maupun pembeli langsung
                paham cara memakainya.
              </p>
            </div>

            <ol className="flex flex-col divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
              {PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                const active = activeIndex === idx;
                return (
                  <li key={pillar.id} className="relative">
                    {active && (
                      <motion.span
                        layoutId="diptych-active-rail"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
                        }
                        aria-hidden="true"
                        className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full bg-[var(--color-accent)]"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveIndex(idx);
                        chapterRefs.current[idx]?.scrollIntoView({
                          behavior: prefersReduced ? "auto" : "smooth",
                          block: "center",
                        });
                      }}
                      className={cn(
                        "w-full text-left py-5 pl-4 pr-2 flex items-start gap-4 cursor-pointer transition-opacity duration-[var(--dur-short)]",
                        active ? "opacity-100" : "opacity-60 hover:opacity-90"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors",
                          active
                            ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)]"
                            : "border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink-2)]"
                        )}
                      >
                        <Icon size={20} weight="regular" aria-hidden="true" />
                      </span>
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[var(--color-accent)]">
                            {pillar.number}
                          </span>
                          <h3 className="title-2 text-[var(--color-ink)]">{pillar.title}</h3>
                        </div>
                        <p className="body-6 text-[var(--color-ink-2)]">{pillar.summary}</p>
                        <p className="caption-4 text-[var(--color-accent)]">{pillar.point}</p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="pt-1">
              <Button href="/etalase" variant="secondary" size="md">
                <span>Lihat contoh etalase terverifikasi</span>
                <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
              </Button>
            </div>
          </div>

          {/* Scrolling right visual stories (3 synced chapters) */}
          <div className="lg:col-span-7 flex flex-col gap-10">
            {/* Chapter 01: Etalase Digital & QR Code */}
            <div
              ref={(el) => {
                chapterRefs.current[0] = el;
              }}
              data-chapter-index={0}
              data-kind="product"
              className="surface-elevated p-6 sm:p-7 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
                <div>
                  <span className="caption-4 text-[var(--color-accent)]">
                    01. Katalog &amp; QR Warung
                  </span>
                  <p className="title-1 text-[var(--color-ink)] mt-0.5">
                    Etalase siap cetak QR untuk meja kasir
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 caption-4 text-[var(--color-success)] shrink-0">
                  <CheckCircle size={15} weight="fill" aria-hidden="true" />
                  <span>Terverifikasi Kurator</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-4 flex flex-col items-center justify-center p-4 rounded-lg bg-[var(--color-paper-2)] gap-2">
                  <QRCodeSVG
                    value="https://pasarlokalpintar.id/etalase/kopi-roti-senja"
                    size={112}
                    bgColor="#DDE6ED"
                    fgColor="#0A2647"
                    level="M"
                  />
                  <span className="font-mono text-xs text-[var(--color-muted)]">
                    Pindai di meja kasir
                  </span>
                </div>
                <dl className="sm:col-span-8 divide-y divide-[var(--color-rule)]">
                  <div className="pb-3">
                    <dt className="caption-4">Alamat Etalase Publik</dt>
                    <dd className="body-4 font-mono text-[var(--color-ink)] mt-0.5 truncate">
                      /etalase/kopi-roti-senja
                    </dd>
                  </div>
                  <div className="py-3 grid grid-cols-2 gap-4">
                    <div>
                      <dt className="caption-4">Arah Pesanan</dt>
                      <dd className="body-5 text-[var(--color-ink)] mt-0.5">Langsung WhatsApp</dd>
                    </div>
                    <div>
                      <dt className="caption-4">Potongan Komisi</dt>
                      <dd className="body-5 font-mono num text-[var(--color-accent)] mt-0.5">Rp 0 (0%)</dd>
                    </div>
                  </div>
                </dl>
              </div>
            </div>

            {/* Chapter 02: Studio Kreator + Mini Comparison */}
            <div
              ref={(el) => {
                chapterRefs.current[1] = el;
              }}
              data-chapter-index={1}
              className="space-y-5"
            >
              <figure className="surface-card overflow-hidden">
                <div className="relative aspect-[4/3]">
                  <Image
                    src="/images/creator-studio-session.jpg"
                    alt="Kreator lokal menata mug keramik dan kain tenun di depan kamera studio dengan pencahayaan alami"
                    fill
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="p-4 border-t border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="body-6 text-[var(--color-ink-2)]">
                    02. Fotografer dan desainer lokal dibandingkan secara adil sebelum dipilih.
                  </span>
                  <Link href="/#simulasi-saw" className="inline-flex items-center gap-1 caption-4 text-[var(--color-accent)] hover:underline shrink-0">
                    <span>Coba bandingkan</span>
                    <ArrowUpRight size={13} weight="regular" aria-hidden="true" />
                  </Link>
                </figcaption>
              </figure>

              <div data-kind="product" className="surface-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="caption-4 text-[var(--color-accent)]">
                    Contoh Perbandingan Fotografer
                  </span>
                  <span className="caption-4">Urutan kecocokan</span>
                </div>
                <div className="divide-y divide-[var(--color-rule)] border-t border-[var(--color-rule)]">
                  <div className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="body-4 text-[var(--color-ink)]">#1 Studio Karsa Rina</p>
                      <p className="caption-4">Rp 180.000, selesai 3 hari, ulasan 4.8</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="body-4 font-mono font-semibold text-[var(--color-accent)] num">
                        89% cocok
                      </p>
                      <p className="caption-4 font-mono num">SAW 0.892</p>
                    </div>
                  </div>
                  <div className="pt-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="body-4 text-[var(--color-ink)]">#2 Bima Lensa Produk</p>
                      <p className="caption-4">Rp 240.000, selesai 2 hari, ulasan 4.9</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="body-4 font-mono font-semibold text-[var(--color-ink-2)] num">
                        85% cocok
                      </p>
                      <p className="caption-4 font-mono num">SAW 0.850</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Chapter 03: Kemasan + Mini Interactive Stock Preview */}
            <div
              ref={(el) => {
                chapterRefs.current[2] = el;
              }}
              data-chapter-index={2}
              className="space-y-5"
            >
              <figure className="surface-card overflow-hidden">
                <div className="relative aspect-[4/3]">
                  <Image
                    src="/images/creator-packaging-design.jpg"
                    alt="Meja kerja desainer kemasan berisi contoh pouch kraft, pita tenun, palet warna, dan sketsa tata letak"
                    fill
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="p-4 border-t border-[var(--color-rule)] body-6 text-[var(--color-ink-2)]">
                  03. Bandingkan pemasok bahan baku dan hitung perkiraan porsi harian sebelum
                  belanja.
                </figcaption>
              </figure>

              {/* Live Mini Stock Preview */}
              <div data-kind="product" className="surface-elevated p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="caption-4 text-[var(--color-accent)]">
                      Contoh Hitung Stok Besok
                    </span>
                    <p className="body-4 text-[var(--color-ink)]">
                      Es Kopi Susu Aren (sisa hari ini: 12 porsi)
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {STOCK_SCENARIOS.map((sc, idx) => (
                      <button
                        key={sc.label}
                        type="button"
                        onClick={() => setStockIdx(idx)}
                        className={cn(
                          "px-2.5 py-1 rounded-[var(--radius-pill)] caption-4 border cursor-pointer transition-colors",
                          stockIdx === idx
                            ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                            : "border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                        )}
                      >
                        {sc.label} ({sc.factor}x)
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[var(--color-rule)]">
                  <div>
                    <p className="caption-4">Proyeksi Permintaan</p>
                    <p className="heading-5 font-mono num text-[var(--color-ink)]">
                      {currentStock.demand} <span className="caption-4">porsi</span>
                    </p>
                  </div>
                  <div>
                    <p className="caption-4">Disarankan Siapkan</p>
                    <p className="heading-5 font-mono num text-[var(--color-accent)]">
                      +{currentStock.prep} <span className="caption-4">porsi</span>
                    </p>
                  </div>
                  <div>
                    <p className="caption-4">Status Skenario</p>
                    <p className="body-4 text-[var(--color-ink)] mt-1">{currentStock.status}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
