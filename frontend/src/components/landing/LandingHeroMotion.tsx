"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, CheckCircle, Storefront, SlidersHorizontal } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";

interface HeroMetrics {
  umkmCount: number;
  kreatorCount: number;
  keputusanCount: number;
}

export function LandingHeroMotion({ metrics }: { metrics: HeroMetrics }) {
  const prefersReduced = useReducedMotion();
  const enterOffset = prefersReduced ? 0 : 14;
  const enterDur = prefersReduced ? 0 : 0.5;

  return (
    <section
      aria-labelledby="hero-heading"
      className="pt-8 pb-16 lg:pt-14 lg:pb-24 paper-grain"
    >
      <div className="container-page relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* 5 Columns Editorial Text Block */}
          <div className="lg:col-span-5 flex flex-col gap-5 max-w-[680px]">
            <h1 id="hero-heading" className="heading-1 text-[var(--color-ink)] max-w-[14ch]">
              <motion.span
                initial={{ opacity: 0.99, y: enterOffset }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: enterDur, ease: [0.22, 1, 0.36, 1] }}
                className="block"
              >
                Temukan UMKM Lokal. Pilih Kreator{" "}
                <span className="text-[var(--color-accent)]">Terukur.</span>
              </motion.span>
            </h1>

            <motion.p
              initial={{ opacity: 0.99, y: enterOffset }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: enterDur, delay: prefersReduced ? 0 : 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="text-[var(--text-lead)] leading-[1.52] text-[var(--color-ink-2)] max-w-[46ch]"
            >
              Etalase digital siap bagikan untuk pelaku usaha kecil, bursa jasa kreator sekitar, dan
              keputusan supplier berbasis metode SAW yang transparan di setiap angkanya.
            </motion.p>

            <motion.div
              initial={{ opacity: 0.99, y: enterOffset }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: enterDur, delay: prefersReduced ? 0 : 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <Button href="/etalase" variant="primary" size="lg">
                <span>Jelajahi Etalase UMKM</span>
                <ArrowUpRight size={18} weight="regular" aria-hidden="true" />
              </Button>
              <Button href="/#simulasi-saw" variant="secondary" size="lg">
                <SlidersHorizontal size={18} weight="regular" aria-hidden="true" />
                <span>Coba Simulasi SAW</span>
              </Button>
            </motion.div>

            {/* Real DB summary row */}
            <motion.dl
              initial={{ opacity: 0.99, y: prefersReduced ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: enterDur, delay: prefersReduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-3 gap-4 pt-5 mt-2 border-t border-[var(--color-rule)]"
            >
              <div>
                <dt className="caption-4">UMKM terverifikasi</dt>
                <dd className="heading-4 font-mono num text-[var(--color-ink)] mt-0.5">
                  {metrics.umkmCount}
                </dd>
              </div>
              <div className="border-l border-[var(--color-rule)] pl-4">
                <dt className="caption-4">Kreator lokal</dt>
                <dd className="heading-4 font-mono num text-[var(--color-ink)] mt-0.5">
                  {metrics.kreatorCount}
                </dd>
              </div>
              <div className="border-l border-[var(--color-rule)] pl-4">
                <dt className="caption-4">Keputusan SAW</dt>
                <dd className="heading-4 font-mono num text-[var(--color-ink)] mt-0.5">
                  {metrics.keputusanCount}
                </dd>
              </div>
            </motion.dl>
          </div>

          {/* 7 Columns Hero Visual Composition */}
          <motion.div
            initial={{ opacity: 0.99, y: prefersReduced ? 0 : 18, scale: prefersReduced ? 1 : 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: prefersReduced ? 0 : 0.6, delay: prefersReduced ? 0 : 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 relative"
          >
            <div className="relative rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper-2)] aspect-[4/3] min-h-[320px] sm:min-h-[430px] shadow-[var(--shadow-elevated)]">
              <Image
                src="/images/hero-umkm-kopi.jpg"
                alt="Meja penyajian Kedai Kopi dan Roti Senja dengan es kopi susu gula aren serta roti panggang segar"
                fill
                priority
                fetchPriority="high"
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="object-cover"
              />

              {/* Top-Right Compact SAW Score Micro-Card */}
              <div
                data-kind="product"
                className="hidden sm:flex flex-col gap-1.5 absolute top-4 right-4 w-[210px] rounded-[10px] border border-[var(--color-rule)] bg-[var(--surface-elevated)] p-3 shadow-[var(--shadow-float)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="caption-4 text-[var(--color-accent)] font-semibold">
                    Peringkat #1 SAW
                  </span>
                  <span className="font-mono text-[var(--text-sm)] font-semibold text-[var(--color-ink)] num">
                    0.892
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[var(--color-paper-2)] overflow-hidden flex">
                  <span className="h-full w-[42%] bg-[var(--color-accent)]" />
                  <span className="h-full w-[31%] bg-[var(--color-ink-2)]" />
                  <span className="h-full w-[17%] bg-[var(--color-amber)]" />
                </div>
                <span className="caption-4 truncate">Harga, Rating, Portofolio</span>
              </div>
            </div>

            {/* Bottom Elevated Storefront Preview Card */}
            <div
              data-kind="product"
              className="mt-4 sm:mt-0 sm:absolute sm:bottom-5 sm:left-5 sm:right-5 rounded-[10px] border border-[var(--color-rule)] bg-[var(--surface-elevated)] p-4 shadow-[var(--shadow-float)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3 min-w-0">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[var(--color-accent-subtle)] text-[var(--color-accent)]">
                  <Storefront size={20} weight="regular" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="body-4 text-[var(--color-ink)] truncate">
                      Kedai Kopi dan Roti Senja
                    </p>
                    <CheckCircle
                      size={16}
                      weight="fill"
                      aria-hidden="true"
                      className="text-[var(--color-success)] shrink-0"
                    />
                  </div>
                  <p className="caption-2 truncate">
                    Etalase terverifikasi dengan QR siap pindai dan kontak WhatsApp langsung
                  </p>
                </div>
              </div>

              <Link
                href="/etalase/kopi-roti-senja"
                className="btn btn--secondary btn--sm shrink-0"
              >
                <span>Buka Etalase</span>
                <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
