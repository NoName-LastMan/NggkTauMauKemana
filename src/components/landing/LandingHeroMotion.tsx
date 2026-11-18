"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowUpRight, CheckCircle, Storefront } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";

interface HeroMetrics {
  umkmCount: number;
  kreatorCount: number;
  keputusanCount: number;
}

export function LandingHeroMotion({ metrics }: { metrics: HeroMetrics }) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="pt-8 pb-16 lg:pt-12 lg:pb-24"
    >
      <div className="container-page">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* 5 Columns Text Block */}
          <div className="lg:col-span-5 flex flex-col gap-6 max-w-[680px]">
            <h1 id="hero-heading" className="heading-1 text-[var(--color-ink)] max-w-[16ch]">
              <motion.span
                initial={{ opacity: 0.99, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="block"
              >
                Temukan UMKM Lokal.
                <br />
                Pilih Kreator Terukur.
              </motion.span>
            </h1>

            <motion.p
              initial={{ opacity: 0.99, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="text-[var(--text-lead)] leading-[1.45] text-[var(--color-ink-2)] max-w-[46ch]"
            >
              Etalase digital siap bagikan untuk pelaku usaha kecil, bursa jasa kreator sekitar, dan
              keputusan supplier dengan bobot SAW yang transparan.
            </motion.p>

            <motion.div
              initial={{ opacity: 0.99, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <Button href="/etalase" variant="primary" size="lg">
                Jelajahi Etalase UMKM
              </Button>
              <Button href="/daftar" variant="secondary" size="lg">
                Daftarkan Usaha
              </Button>
            </motion.div>

            {/* Real DB summary row (never invented numbers — Gate 46a) */}
            <motion.dl
              initial={{ opacity: 0.99, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-3 gap-4 pt-5 mt-2 border-t border-[var(--color-rule)]"
            >
              <div>
                <dt className="caption-4">UMKM aktif</dt>
                <dd className="heading-5 num text-[var(--color-ink)] mt-0.5">
                  {metrics.umkmCount}
                </dd>
              </div>
              <div className="border-l border-[var(--color-rule)] pl-4">
                <dt className="caption-4">Kreator lokal</dt>
                <dd className="heading-5 num text-[var(--color-ink)] mt-0.5">
                  {metrics.kreatorCount}
                </dd>
              </div>
              <div className="border-l border-[var(--color-rule)] pl-4">
                <dt className="caption-4">Keputusan tercatat</dt>
                <dd className="heading-5 num text-[var(--color-ink)] mt-0.5">
                  {metrics.keputusanCount}
                </dd>
              </div>
            </motion.dl>
          </div>

          {/* 7 Columns Hero Visual Composition (Photograph + Real Product Preview) */}
          <motion.div
            initial={{ opacity: 0.99, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 relative"
          >
            <div className="relative rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper-2)] aspect-[4/3] min-h-[320px] sm:min-h-[420px]">
              <Image
                src="/images/hero-umkm-kopi.jpg"
                alt="Meja penyajian Kedai Kopi dan Roti Senja dengan es kopi susu gula aren serta roti panggang segar"
                fill
                priority
                fetchPriority="high"
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="object-cover"
              />
            </div>

            {/* Product interface snippet floating over bottom edge without hiding key photo focus */}
            <div
              data-kind="product"
              className="mt-4 sm:mt-0 sm:absolute sm:bottom-5 sm:left-5 sm:right-5 rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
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
                      weight="regular"
                      aria-hidden="true"
                      className="text-[var(--color-success)] shrink-0"
                    />
                  </div>
                  <p className="caption-2 truncate">
                    Skor SAW supplier kemasan tertinggi 0.892 dari 3 kandidat lolos
                  </p>
                </div>
              </div>

              <Button href="/etalase/kopi-roti-senja" variant="secondary" size="sm">
                <span>Buka Etalase</span>
                <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

