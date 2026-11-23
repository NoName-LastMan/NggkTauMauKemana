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
      className="pt-8 pb-16 lg:pt-14 lg:pb-24 bg-studio-hero"
    >
      <div className="container-page relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* 5 Columns Editorial Text Block */}
          <div className="lg:col-span-5 flex flex-col gap-5 max-w-[680px]">
            <p className="caption-4 text-[var(--color-accent)] font-semibold tracking-wide uppercase">
              Direktori UMKM &amp; Kreator Semarang
            </p>
            <h1 id="hero-heading" className="heading-1 text-[var(--color-ink)] max-w-[16ch]">
              <motion.span
                initial={{ opacity: 0.99, y: enterOffset }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: enterDur, ease: [0.22, 1, 0.36, 1] }}
                className="block"
              >
                Perluas pasar UMKM{" "}
                <span className="text-[var(--color-accent)]">tanpa potongan</span>{" "}
                komisi.
              </motion.span>
            </h1>

            <motion.p
              initial={{ opacity: 0.99, y: enterOffset }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: enterDur, delay: prefersReduced ? 0 : 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="text-[var(--text-lead)] leading-[1.52] text-[var(--color-ink-2)] max-w-[46ch]"
            >
              Lihat menu warung dan kerajinan sekitar, pesan langsung lewat WhatsApp tanpa biaya
              perantara, serta bantu pemilik usaha memilih fotografer dan pemasok secara adil.
            </motion.p>

            <motion.div
              initial={{ opacity: 0.99, y: enterOffset }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: enterDur, delay: prefersReduced ? 0 : 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <Button href="/etalase" variant="primary" size="lg">
                <span>Jelajahi Katalog UMKM</span>
                <ArrowUpRight size={18} weight="regular" aria-hidden="true" />
              </Button>
              <Button href="/#simulasi-saw" variant="quiet" size="md">
                <SlidersHorizontal size={17} weight="regular" aria-hidden="true" />
                <span>Coba pilih mitra</span>
              </Button>
            </motion.div>

            {/* Real summary row */}
            <motion.dl
              initial={{ opacity: 0.99, y: prefersReduced ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: enterDur, delay: prefersReduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-3 gap-4 pt-5 mt-2 border-t border-[var(--color-rule)]"
            >
              <div>
                <dt className="caption-4">Usaha terverifikasi</dt>
                <dd className="heading-4 font-mono num text-[var(--color-accent)] mt-0.5">
                  {metrics.umkmCount}
                </dd>
              </div>
              <div className="border-l border-[var(--color-rule)] pl-4">
                <dt className="caption-4">Kreator sekitar</dt>
                <dd className="heading-4 font-mono num text-[var(--color-ink)] mt-0.5">
                  {metrics.kreatorCount}
                </dd>
              </div>
              <div className="border-l border-[var(--color-rule)] pl-4">
                <dt className="caption-4">Pilihan tercatat</dt>
                <dd className="heading-4 font-mono num text-[var(--color-ink)] mt-0.5">
                  {metrics.keputusanCount}
                </dd>
              </div>
            </motion.dl>
          </div>

          {/* 7 Columns Matted White Studio Gallery Frame */}
          <motion.div
            initial={{ opacity: 0.99, y: prefersReduced ? 0 : 18, scale: prefersReduced ? 1 : 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: prefersReduced ? 0 : 0.6, delay: prefersReduced ? 0 : 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div
              data-kind="product"
              className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--surface-elevated)] p-2.5 sm:p-3 shadow-[var(--shadow-float)] space-y-3"
            >
              <div className="relative rounded-lg overflow-hidden bg-[var(--color-paper-2)] aspect-[4/3] min-h-[290px] sm:min-h-[400px]">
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

              <div className="px-2 pb-1.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent-subtle)] text-[var(--color-accent)]">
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
                      Kec. Tembalang, Semarang. Katalog siap pindai QR dan pesan langsung via WhatsApp.
                    </p>
                  </div>
                </div>

                <Link
                  href="/etalase/kopi-roti-senja"
                  className="btn btn--secondary btn--sm shrink-0"
                >
                  <span>Lihat Menu</span>
                  <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
