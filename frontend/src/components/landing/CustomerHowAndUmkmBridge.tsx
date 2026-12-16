"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle,
  Sparkle,
  Storefront,
} from "@phosphor-icons/react";
import { BentoCard } from "@/components/ui/BentoDashboardWidgets";
import { EditorialReveal, StaggerRevealItem } from "@/components/ui/MotionPrimitives";

const BUYER_STEPS = [
  {
    step: "01",
    title: "Cari Produk Sekitar",
    desc: "Pilih kuliner, kopi, wastra, atau kriya berdasarkan kategori dan kecamatan terdekat.",
  },
  {
    step: "02",
    title: "Klik + Catat Pesanan",
    desc: "Kumpulkan beberapa item ke Laci WA tanpa perlu bikin akun atau isi form panjang.",
  },
  {
    step: "03",
    title: "Kirim Langsung ke WA Pemilik",
    desc: "Pesan terkirim otomatis ke WhatsApp pemilik toko — 0% komisi, harga jujur langsung ke UMKM.",
  },
];

export function CustomerHowAndUmkmBridge() {
  return (
    <section
      id="cara-belanja"
      aria-labelledby="buyer-how-heading"
      className="py-14 pb-24 md:pb-18 lg:py-18 fx-paper-grain border-t border-[var(--color-rule)]"
    >
      <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 7 Cols: 3-step customer flow with staggered tactile cards */}
        <EditorialReveal className="lg:col-span-7 flex">
          <div className="w-full brutalist-card rounded-[16px] p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
                  0% Komisi · Langsung ke Pemilik
                </p>
                <h2 id="buyer-how-heading" className="heading-3 text-[var(--color-ink)]">
                  Belanja semudah marketplace, tanpa potongan aplikasi
                </h2>
              </div>
              <Link
                href="/etalase"
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-accent)] no-underline hover:underline shrink-0"
              >
                <span>Buka Katalog</span>
                <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {BUYER_STEPS.map((item, idx) => (
                <StaggerRevealItem key={item.step} index={idx} className="flex">
                  <div className="w-full fx-offset-interactive rounded-[12px] p-4 space-y-2.5 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)] font-mono text-xs font-bold num">
                        <CheckCircle size={13} weight="fill" aria-hidden="true" />
                        {item.step}
                      </span>
                      {idx < BUYER_STEPS.length - 1 && (
                        <ArrowRight
                          size={13}
                          weight="bold"
                          aria-hidden="true"
                          className="hidden sm:inline text-[var(--color-muted)]"
                        />
                      )}
                    </div>
                    <div className="space-y-1">
                      <h3 className="body-4 font-bold text-[var(--color-ink)]">{item.title}</h3>
                      <p className="caption-4 text-[var(--color-ink-2)]">{item.desc}</p>
                    </div>
                  </div>
                </StaggerRevealItem>
              ))}
            </div>
          </div>
        </EditorialReveal>

        {/* Right 5 Cols: Attitude Indigo Spotlight UMKM & Kreator bridge card */}
        <EditorialReveal delay={0.08} className="lg:col-span-5 flex">
          <BentoCard className="w-full rounded-[16px] bg-attitude-hero text-[var(--color-on-navy)] border border-[var(--halo-stage-border)] p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-[var(--shadow-elevated)]">
            <div className="space-y-3.5 relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="bg-attitude-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-[var(--att-rose)]">
                  <Storefront size={14} weight="fill" aria-hidden="true" />
                  <span>Untuk Pelaku Usaha &amp; Kreator</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] fx-citron-badge font-mono text-[11px] font-extrabold">
                  <Sparkle size={12} weight="fill" aria-hidden="true" />
                  <span>0% Komisi</span>
                </span>
              </div>

              <h2 className="heading-4 text-[var(--color-on-navy)]">
                Punya UMKM atau Jasa Kreatif Lokal?
              </h2>
              <p className="body-6 text-[var(--color-on-navy-muted)]">
                Cek kesiapan visual usahamu dalam 30 detik, buka etalase 10 tema tanpa coding, dan
                temukan fotografer, desainer kemasan, atau pemasok lewat metode SAW.
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-3">
              <Link
                href="/untuk-umkm"
                className="btn min-h-[46px] px-5 rounded-[10px] bg-[var(--att-pearl)] text-[var(--att-midnight)] fx-offset-interactive fx-bevel-light font-bold no-underline"
              >
                <span>Pelajari Ruang Khusus UMKM</span>
                <ArrowRight size={15} weight="bold" className="m-arrow" aria-hidden="true" />
              </Link>
              <Link
                href="/masuk"
                className="btn min-h-[46px] px-4 rounded-[10px] fx-glass-sheen text-[var(--color-on-navy)] hover:bg-[var(--color-navy-surface-2)] font-semibold no-underline"
              >
                <span>Masuk / Demo</span>
              </Link>
            </div>
          </BentoCard>
        </EditorialReveal>
      </div>
    </section>
  );
}
