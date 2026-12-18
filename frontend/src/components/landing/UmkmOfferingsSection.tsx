"use client";

import Link from "next/link";
import {
  ArrowRight,
  ChartLineUp,
  CheckCircle,
  Palette,
  QrCode,
  ShieldCheck,
  SlidersHorizontal,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { EditorialReveal, StaggerRevealItem } from "@/components/ui/MotionPrimitives";

const OFFERINGS = [
  {
    step: "01",
    badge: "0% Komisi Permanen",
    title: "Toko Digital 10 Tema & Poster QR Kasir",
    summary:
      "Buka etalase produk sendiri tanpa coding, ganti tampilan dari 10 paket tema siap pakai, dan cetak poster QR A5 untuk meja kasir.",
    bullets: [
      "Pesanan pelanggan langsung masuk ke WhatsApp pemilik usaha",
      "Tanpa biaya admin, tanpa potongan transaksi, tanpa perang iklan",
    ],
    ctaLabel: "Coba Demo 10 Tema",
    ctaHref: "#paket-tema-toko",
    icon: QrCode,
    tone: "bg-[var(--color-accent-subtle)] text-[var(--color-accent)]",
  },
  {
    step: "02",
    badge: "Bursa Kreator Semarang",
    title: "Upgrade Foto & Kemasan bareng Kreator Lokal",
    summary:
      "Butuh foto menu lebih menggugah atau kemasan naik kelas? Pilih paket jasa transparan atau buat brief agar dilamar studio lokal terverifikasi.",
    bullets: [
      "Portofolio nyata & rating kolaborasi UMKM terdokumentasi",
      "Ringkasan MoU kerja 1-halaman siap cetak dengan revisi jelas",
    ],
    ctaLabel: "Lihat Bukti Before/After",
    ctaHref: "#bukti-kolaborasi",
    icon: Palette,
    tone: "bg-[var(--color-craft-subtle)] text-[var(--color-craft)]",
  },
  {
    step: "03",
    badge: "Metode SAW Transparan",
    title: "Asisten Pilih Pemasok & Kreator Terbaik",
    summary:
      "Tidak perlu menebak-nebak saat memilih pemasok bahan baku atau kreator. Bandingkan harga, kecepatan, jarak, dan kualitas secara objektif.",
    bullets: [
      "Perhitungan Simple Additive Weighting (SAW) lengkap grafik radar",
      "Bobot prioritas bisa disesuaikan: paling hemat, tercepat, atau kualitas",
    ],
    ctaLabel: "Uji Simulasi SAW",
    ctaHref: "#simulasi-saw",
    icon: SlidersHorizontal,
    tone: "bg-[var(--color-success-subtle)] text-[var(--color-success)]",
  },
  {
    step: "04",
    badge: "Kokpit Operasional",
    title: "Prediksi Stok Harian & Riwayat Keputusan",
    summary:
      "Satu ruang kerja UMKM untuk mengelola daftar produk, memantau proyeksi stok harian, dan menyimpan catatan evaluasi mitra.",
    bullets: [
      "Panduan 3 tahap siap jual dari toko, visual, hingga pasokan",
      "Cek skor kesiapan usaha dalam 30 detik sebelum mulai",
    ],
    ctaLabel: "Cek Skor Usaha 30 Detik",
    ctaHref: "#diagnosa-kesiapan",
    icon: ChartLineUp,
    tone: "bg-[var(--color-amber-subtle)] text-[var(--color-amber)]",
  },
] as const;

const DIFFERENCES = [
  {
    icon: ShieldCheck,
    title: "0% Potongan Komisi",
    desc: "100% margin penjualan tetap jadi milik UMKM — tidak tergerus biaya admin 10–25% seperti aplikasi besar.",
  },
  {
    icon: WhatsappLogo,
    title: "Pelanggan Langsung ke WA Anda",
    desc: "Kontak pembeli tidak dikunci oleh platform. Anda bisa langsung bangun pelanggan tetap di sekitar Semarang.",
  },
  {
    icon: Palette,
    title: "Dibantu Naik Kelas, Bukan Dibiarkan Sendiri",
    desc: "Ada ekosistem kreator lokal untuk perbaiki foto/kemasan plus asisten data SAW untuk memilih mitra terbaik.",
  },
] as const;

export function UmkmOfferingsSection() {
  return (
    <section
      id="apa-yang-ditawarkan"
      aria-labelledby="umkm-offerings-heading"
      className="py-12 lg:py-16 bg-[var(--color-paper-elevated)] border-b border-[var(--color-rule)]"
    >
      <div className="container-page space-y-8">
        <EditorialReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-[64ch]">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] font-mono text-xs font-bold uppercase tracking-wider">
              Apa yang Ditawarkan untuk UMKM
            </span>
            <h2 id="umkm-offerings-heading" className="heading-2 text-[var(--color-ink)]">
              Empat fasilitas gratis untuk membantu UMKM jualan lebih rapi dan naik kelas
            </h2>
            <p className="body-5 text-[var(--color-ink-2)]">
              Begitu terdaftar dan terverifikasi, pemilik usaha langsung mendapat seluruh perangkat
              etalase, kolaborasi kreator lokal, hingga alat bantu operasional berikut:
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/daftar?peran=UMKM"
              className="btn btn--primary btn--md no-underline"
            >
              <span>Daftar UMKM Gratis</span>
              <ArrowRight size={15} weight="bold" className="m-arrow" aria-hidden="true" />
            </Link>
            <Link
              href="/kreator-lokal"
              className="btn btn--secondary btn--md no-underline"
            >
              <span>Lihat Galeri Kreator</span>
            </Link>
          </div>
        </EditorialReveal>

        {/* 4 Concrete Offerings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {OFFERINGS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <StaggerRevealItem key={item.step} index={idx} className="flex">
                <article className="w-full brutalist-card rounded-[14px] p-5 flex flex-col justify-between gap-5">
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--color-rule)] fx-bevel-light ${item.tone}`}
                      >
                        <Icon size={20} weight="duotone" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-xs font-bold text-[var(--color-muted)] num">
                        {item.step} / 04
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] text-[11px] font-bold text-[var(--color-ink-2)]">
                        {item.badge}
                      </span>
                      <h3 className="title-3 text-[var(--color-ink)] leading-snug">
                        {item.title}
                      </h3>
                      <p className="caption-2 text-[var(--color-ink-2)] leading-relaxed">
                        {item.summary}
                      </p>
                    </div>

                    <ul className="space-y-1.5 pt-1">
                      {item.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-2 caption-4 text-[var(--color-ink)]"
                        >
                          <CheckCircle
                            size={14}
                            weight="fill"
                            aria-hidden="true"
                            className="text-[var(--color-success)] shrink-0 mt-0.5"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-[var(--color-rule)]">
                    <Link
                      href={item.ctaHref}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-accent)] no-underline hover:underline"
                    >
                      <span>{item.ctaLabel}</span>
                      <ArrowRight size={13} weight="bold" className="m-arrow" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </StaggerRevealItem>
            );
          })}
        </div>

        {/* Crisp 3-Point Value Comparison Strip */}
        <EditorialReveal delay={0.06}>
          <div className="rounded-[14px] border border-[var(--color-rule-2)] bg-[var(--color-paper)] p-5 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:divide-x divide-[var(--color-rule)]">
              {DIFFERENCES.map((diff, idx) => {
                const DiffIcon = diff.icon;
                return (
                  <div
                    key={diff.title}
                    className={idx > 0 ? "md:pl-5 space-y-1.5" : "space-y-1.5"}
                  >
                    <div className="inline-flex items-center gap-2 text-sm font-bold text-[var(--color-ink)]">
                      <DiffIcon
                        size={18}
                        weight="duotone"
                        className="text-[var(--color-accent)] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{diff.title}</span>
                    </div>
                    <p className="caption-2 text-[var(--color-ink-2)] leading-relaxed">
                      {diff.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </EditorialReveal>
      </div>
    </section>
  );
}
