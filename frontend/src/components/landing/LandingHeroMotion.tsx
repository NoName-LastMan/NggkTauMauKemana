"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  BowlFood,
  Coffee,
  Cookie,
  Drop,
  Gift,
  MapTrifold,
  ShieldCheck,
  Storefront,
  TShirt,
  WhatsappLogo,
} from "@phosphor-icons/react";

interface HeroMetrics {
  umkmCount: number;
  kreatorCount: number;
  keputusanCount: number;
}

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
];

export function LandingHeroMotion({ metrics }: { metrics: HeroMetrics }) {
  const prefersReduced = Boolean(useReducedMotion());

  return (
    <section
      aria-labelledby="hero-heading"
      className="fx-paper-grain pt-4 pb-5 lg:pt-5 lg:pb-6 border-b border-[var(--color-rule)]"
    >
      <div className="container-page space-y-3.5">
        {/* Compact Customer-First Marketplace Welcome Banner */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0.94, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReduced ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="brutalist-stage rounded-[14px] overflow-hidden"
        >
          <div className="px-5 py-4 sm:px-6 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 max-w-[62ch]">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-bold">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[6px] fx-citron-badge">
                  <ShieldCheck size={13} weight="fill" aria-hidden="true" />
                  <span>0% Komisi</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[6px] bg-[var(--color-navy-surface)] text-[var(--att-pearl)] border border-[var(--color-navy-rule)]">
                  <WhatsappLogo size={13} weight="fill" className="text-[var(--color-success)]" aria-hidden="true" />
                  <span>Pesan Langsung ke WA Pemilik</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[6px] bg-[var(--color-navy-surface)] text-[var(--color-on-navy-muted)] border border-[var(--color-navy-rule)] num">
                  <Storefront size={13} weight="fill" className="text-[var(--att-rose)]" aria-hidden="true" />
                  <span>{metrics.umkmCount} Gerai UMKM Terkurasi</span>
                </span>
              </div>

              <h1
                id="hero-heading"
                className="heading-2 text-[var(--color-accent-ink)] leading-tight"
              >
                Belanja produk UMKM Semarang langsung dari katalog di bawah.
              </h1>

              <p className="body-6 text-[var(--color-on-navy-muted)]">
                Pilih makanan, kopi, wastra, atau kriya terdekat — catat ke Laci WA tanpa bikin akun, tanpa potongan aplikasi.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/etalase"
                className="btn min-h-[42px] px-4 rounded-[10px] bg-[var(--att-pearl)] text-[var(--att-midnight)] fx-offset-interactive fx-bevel-light text-xs sm:text-sm font-bold no-underline"
              >
                <MapTrifold size={16} weight="bold" aria-hidden="true" />
                <span>Peta &amp; Semua Toko</span>
              </Link>
              <Link
                href="/untuk-umkm"
                className="btn min-h-[42px] px-4 rounded-[10px] fx-glass-sheen text-[var(--color-on-navy)] hover:bg-[var(--color-navy-surface-2)] text-xs sm:text-sm font-semibold no-underline"
              >
                <span>Punya UMKM?</span>
                <ArrowRight size={14} weight="bold" className="m-arrow" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Compact 6-Category Quick Strip */}
        <div
          aria-label="Kategori belanja produk UMKM cepat"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2"
        >
          {QUICK_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.label}
                href={cat.href}
                className="group fx-offset-interactive rounded-[10px] px-3 py-2.5 flex items-center gap-2.5 no-underline"
              >
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--color-rule)] fx-bevel-light ${cat.tint}`}
                >
                  <Icon size={16} weight="duotone" aria-hidden="true" />
                </span>
                <span className="text-xs font-bold text-[var(--color-ink)] leading-tight truncate">
                  {cat.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
