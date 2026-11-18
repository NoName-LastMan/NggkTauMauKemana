"use client";

import * as React from "react";
import Image from "next/image";
import { QrCode, SlidersHorizontal, Package } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";

const PILLARS = [
  {
    id: "pilar-1",
    number: "01",
    title: "Akses Pasar lewat Etalase Digital",
    summary:
      "UMKM kuliner, kopi, dan kriya punya katalog daring yang mudah dicari warga sekitar dan dibagikan lewat tautan atau QR Code gerai.",
    point: "Tanpa keranjang belanja atau potongan pembayaran platform.",
    icon: QrCode,
  },
  {
    id: "pilar-2",
    number: "02",
    title: "Bursa Kreator Lokal dengan SAW",
    summary:
      "Desainer kemasan, fotografer produk, dan pembuat konten lokal disaring dulu berdasar ketersediaan tenggat, lalu diperingkat dari harga, rating, dan kecocokan karya.",
    point: "Setiap skor tampil lengkap dengan alasan dan kontribusi kriteria.",
    icon: SlidersHorizontal,
  },
  {
    id: "pilar-3",
    number: "03",
    title: "Efisiensi Supplier dan Estimasi Stok",
    summary:
      "Mesin SAW yang sama dipakai ulang untuk memilih supplier bahan baku, dilengkapi kalkulator skenario stok harian agar usaha terhindar dari kehabisan atau sisa berlebih.",
    point: "Keputusan akhir selalu di tangan pemilik usaha.",
    icon: Package,
  },
];

export function StickyPillarDiptych() {
  return (
    <section aria-labelledby="pillars-heading" className="py-20 lg:py-28">
      <div className="container-page">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Sticky left narrative column */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-6">
            <h2 id="pillars-heading" className="heading-2 text-[var(--color-ink)]">
              Tiga pilar setara untuk pertumbuhan usaha lokal
            </h2>
            <p className="body-3 text-[var(--color-ink-2)] max-w-[44ch]">
              Dirancang khusus bagi pelaku usaha nonteknis agar mudah dipahami tanpa istilah rumit.
            </p>

            <ol className="flex flex-col divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <li key={pillar.id} className="py-5 flex items-start gap-4">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-accent)]">
                      <Icon size={20} weight="regular" aria-hidden="true" />
                    </span>
                    <div className="space-y-1">
                      <h3 className="title-2 text-[var(--color-ink)]">{pillar.title}</h3>
                      <p className="body-6 text-[var(--color-ink-2)]">{pillar.summary}</p>
                      <p className="caption-4 text-[var(--color-accent)]">{pillar.point}</p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="pt-2">
              <Button href="/etalase" variant="secondary" size="md">
                Lihat Contoh Etalase Terverifikasi
              </Button>
            </div>
          </div>

          {/* Scrolling right visual story column */}
          <div className="lg:col-span-7 flex flex-col gap-10">
            <figure className="rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
              <div className="relative aspect-[4/3]">
                <Image
                  src="/images/creator-studio-session.jpg"
                  alt="Kreator lokal menata mug keramik dan kain tenun di depan kamera studio dengan pencahayaan alami"
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="p-4 border-t border-[var(--color-rule)] body-6 text-[var(--color-ink-2)]">
                Pelaku ekonomi kreatif lokal membantu produk UMKM tampil meyakinkan sebelum etalase
                dibagikan ke calon pembeli baru.
              </figcaption>
            </figure>

            {/* Real product UI artifact: Etalase QR & Direct Contact */}
            <div
              data-kind="product"
              className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-6 sm:p-8 flex flex-col gap-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
                <div>
                  <p className="title-2 text-[var(--color-ink)]">
                    Etalase siap cetak QR dan tautan langsung
                  </p>
                  <p className="caption-2">
                    Pembeli memindai kode di meja gerai lalu menghubungi pemilik lewat WhatsApp.
                  </p>
                </div>
                <span className="inline-flex items-center px-3 py-1 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] body-5 shrink-0">
                  Terverifikasi Admin
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-[8px] bg-[var(--color-paper)] border border-[var(--color-rule)]">
                  <p className="caption-4">Tautan Publik</p>
                  <p className="body-4 font-mono text-[var(--color-ink)] mt-1 truncate">
                    /etalase/kopi-roti-senja
                  </p>
                </div>
                <div className="p-4 rounded-[8px] bg-[var(--color-paper)] border border-[var(--color-rule)]">
                  <p className="caption-4">Arah Transaksi</p>
                  <p className="body-4 text-[var(--color-ink)] mt-1">
                    Langsung ke WhatsApp UMKM
                  </p>
                </div>
                <div className="p-4 rounded-[8px] bg-[var(--color-paper)] border border-[var(--color-rule)]">
                  <p className="caption-4">Status Pembayaran Web</p>
                  <p className="body-4 text-[var(--color-ink)] mt-1">
                    Tanpa biaya potong sistem
                  </p>
                </div>
              </div>
            </div>

            <figure className="rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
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
                Setiap kreator menampilkan contoh karya, tarif mulai dari, estimasi hari kerja, dan
                status ketersediaan sebelum tenggat.
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}

