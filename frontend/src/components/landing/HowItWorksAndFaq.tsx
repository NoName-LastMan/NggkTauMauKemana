"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CaretDown,
  Palette,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Storefront,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { StaggerRevealItem } from "@/components/ui/MotionPrimitives";
import { cn } from "@/lib/cn";

type WorkflowRoleId = "pembeli" | "umkm" | "kreator" | "kurator";

interface WorkflowStep {
  num: string;
  phase: string;
  title: string;
  detail: string;
}

interface RoleWorkflowSpec {
  id: WorkflowRoleId;
  label: string;
  badge: string;
  summary: string;
  ctaLabel: string;
  ctaHref: string;
  icon: React.ComponentType<{ size?: number; weight?: "regular" | "bold" | "duotone" | "fill" }>;
  steps: [WorkflowStep, WorkflowStep, WorkflowStep, WorkflowStep];
}

const ROLE_WORKFLOWS: readonly RoleWorkflowSpec[] = [
  {
    id: "pembeli",
    label: "Pembeli & Warga",
    badge: "Belanja 0% Komisi",
    summary:
      "Temukan kuliner, kopi, wastra, dan kriya tetangga di Semarang lalu pesan langsung ke WhatsApp pemilik usaha tanpa biaya tambahan aplikasi.",
    ctaLabel: "Jelajahi Katalog UMKM",
    ctaHref: "/etalase",
    icon: ShoppingBag,
    steps: [
      {
        num: "01",
        phase: "Pencarian Cepat",
        title: "Cari menu atau pilih kecamatan",
        detail:
          "Ketik nama makanan/kerajinan di bilah atas, filter gerai yang sedang buka (WIB), atau buka peta klaster kecamatan.",
      },
      {
        num: "02",
        phase: "Etalase Bertema",
        title: "Lihat katalog & catat pesanan",
        detail:
          "Buka halaman toko berverifikasi atau pindai QR meja kasir, lalu klik + Catat pada produk yang diinginkan.",
      },
      {
        num: "03",
        phase: "Langsung ke Pemilik",
        title: "Kirim daftar pesanan ke WhatsApp",
        detail:
          "Rincian item dan estimasi harga otomatis disusun rapi menjadi pesan WhatsApp langsung ke nomor resmi pemilik gerai.",
      },
      {
        num: "04",
        phase: "Langganan Lokal",
        title: "Simpan toko favorit Anda",
        detail:
          "Tandai gerai langganan agar tersimpan di perangkat dan dapat dibuka kembali kapan saja lewat menu Disimpan.",
      },
    ],
  },
  {
    id: "umkm",
    label: "Pemilik UMKM",
    badge: "Toko Tanpa Coding + SAW",
    summary:
      "Buka toko digital gratis, pilih paket tema siap pakai tanpa coding, cetak poster QR kasir, dan pilih kreator atau pemasok dengan metode SAW.",
    ctaLabel: "Buka Ruang Kerja UMKM",
    ctaHref: "/masuk",
    icon: Storefront,
    steps: [
      {
        num: "01",
        phase: "Aktivasi Gerai",
        title: "Daftar usaha & verifikasi kurator",
        detail:
          "Isi profil usaha, jam operasional, dan unggah foto menu. Kurator meninjau keaslian data sebelum toko tayang publik.",
      },
      {
        num: "02",
        phase: "Desain Instan",
        title: "Pilih Paket Tema Toko & cetak QR",
        detail:
          "Ubah suasana etalase dari 10 paket tema siap pakai (termasuk Brutalist Citron, Matcha Organik, dan Nusantara) sekali klik plus cetak poster QR kasir.",
      },
      {
        num: "03",
        phase: "Keputusan Objektif",
        title: "Seleksi kreator & pemasok via SAW",
        detail:
          "Ajukan brief foto/kemasan, terima proposal kreator, atau bandingkan kandidat & supplier memakai skor SAW, grafik radar, dan MoU.",
      },
      {
        num: "04",
        phase: "Operasional Harian",
        title: "Hitung stok besok & evaluasi hasil",
        detail:
          "Gunakan simulator stok harian (cuaca/akhir pekan) lengkap proyeksi HPP, lalu catat evaluasi hasil kerja sama di Buku Riwayat.",
      },
    ],
  },
  {
    id: "kreator",
    label: "Kreator Lokal",
    badge: "Bursa Jasa Dua Arah",
    summary:
      "Tampilkan portofolio & paket layanan kreatif, tangkap brief terbuka dari UMKM sekitar, dan terima 100% nilai proyek tanpa potongan platform.",
    ctaLabel: "Buka Studio Kreator",
    ctaHref: "/kreator-lokal",
    icon: Palette,
    steps: [
      {
        num: "01",
        phase: "Etalase Jasa",
        title: "Publikasikan paket jasa & portofolio",
        detail:
          "Atur tarif mulai, estimasi hari kerja, status slot mingguan, paket layanan (gigs), dan contoh foto/desain terbaik Anda.",
      },
      {
        num: "02",
        phase: "Radar Peluang",
        title: "Pantau bursa brief terbuka UMKM",
        detail:
          "Cek radar kebutuhan per kecamatan Semarang dan temukan brief fotografi, logo, atau kemasan yang sedang mencari mitra.",
      },
      {
        num: "03",
        phase: "Alur Dua Arah",
        title: "Kirim penawaran atau terima SAW",
        detail:
          "Ajukan proposal harga & waktu pengerjaan ke brief terbuka, atau konfirmasi langsung saat UMKM menunjuk studio Anda lewat SAW.",
      },
      {
        num: "04",
        phase: "Reputasi Terbukti",
        title: "Selesaikan proyek & naikkan skor",
        detail:
          "Koordinasi pengerjaan langsung via WhatsApp; ulasan proyek selesai dari UMKM otomatis memperbarui rating histori SAW Anda.",
      },
    ],
  },
  {
    id: "kurator",
    label: "Kurator & SDG 8",
    badge: "Tata Kelola Netral",
    summary:
      "Menjaga kepercayaan warga lewat verifikasi usaha asli dan pemetaan ekosistem kecamatan tanpa mengintervensi keputusan bisnis UMKM.",
    ctaLabel: "Lihat Laporan Dampak SDG 8",
    ctaHref: "/dampak",
    icon: ShieldCheck,
    steps: [
      {
        num: "01",
        phase: "Penjaga Keaslian",
        title: "Kurasi pendaftaran UMKM & kreator",
        detail:
          "Tinjau kelengkapan profil beserta pratinjau kartu katalog publik sebelum memberikan status Terverifikasi.",
      },
      {
        num: "02",
        phase: "Pemerataan Wilayah",
        title: "Pantau kesenjangan per kecamatan",
        detail:
          "Identifikasi kecamatan dengan jumlah UMKM tinggi namun minim kreator pendukung melalui grafik sebaran ekosistem.",
      },
      {
        num: "03",
        phase: "Batas Kewenangan",
        title: "Moderasi tanpa intervensi SAW",
        detail:
          "Admin mengelola kategori, wilayah, dan visibilitas katalog, sedangkan bobot prioritas serta pilihan mitra murni milik UMKM.",
      },
      {
        num: "04",
        phase: "Akuntabilitas Publik",
        title: "Publikasi metrik dampak ekonomi",
        detail:
          "Seluruh kunjungan QR, kolaborasi kreator selesai, dan tingkat kepatuhan keputusan SAW dirangkum transparan mendukung SDG 8.",
      },
    ],
  },
] as const;

const SYSTEM_FLOW_NODES = [
  {
    step: " Tahap Hulu",
    title: "Etalase Bertema & QR Gerai",
    detail: "Toko UMKM tampil profesional dengan 4 paket tema tanpa coding, status jam buka WIB, dan pindai QR meja kasir.",
    icon: Storefront,
  },
  {
    step: "Mesin Inti",
    title: "Bursa Dua Arah & Metode SAW",
    detail: "Penyaringan syarat wajib dilanjutkan normalisasi Cost (min/x) & Benefit (x/max) serta proposal langsung dari kreator.",
    icon: SlidersHorizontal,
  },
  {
    step: "Tahap Hilir",
    title: "Kesepakatan WA 0% Komisi",
    detail: "Pesanan produk maupun MoU kerja sama kreator diteruskan langsung ke WhatsApp resmi tanpa potongan biaya sepeser pun.",
    icon: WhatsappLogo,
  },
];

const RISK_GUARANTEES = [
  {
    title: "Rp 0 potongan komisi",
    detail: "Pesanan langsung terhubung ke WhatsApp resmi pemilik usaha.",
  },
  {
    title: "Tanpa penahanan dana",
    detail: "Tidak ada keranjang, checkout, maupun escrow pembayaran di platform.",
  },
  {
    title: "Paket tema tanpa coding",
    detail: "Ganti tampilan warna & layout toko publik cukup dengan sekali klik.",
  },
  {
    title: "Kendali penuh pemilik",
    detail: "Skor SAW membantu analisis; keputusan akhir tetap di tangan Anda.",
  },
];

const FAQS = [
  {
    q: "Bagaimana alur kerja pemesanan bagi pembeli jika tidak ada tombol checkout atau pembayaran?",
    a: "Pembeli memilih produk di etalase UMKM dengan mengeklik tombol '+ Catat', menulis catatan opsional (misal jam ambil), lalu menekan 'Kirim Daftar via WA'. Sistem menyusun rincian pesanan beserta perkiraan total harga langsung ke WhatsApp pemilik usaha sehingga transaksi berlangsung 100% bebas potongan komisi.",
  },
  {
    q: "Bagaimana cara kerja Paket Tema & Desain Toko Tanpa Coding untuk UMKM?",
    a: "Di beranda maupun menu 'Tema Toko & Produk' (/umkm/etalase), pemilik UMKM cukup mengeklik salah satu dari 10 paket tema siap pakai (seperti Cobalt Modern, Brutalist Citron, Matcha Organik, Sky Cerulean, atau Nusantara Kopi). Pratinjau langsung berubah seketika dan halaman publik /etalase/[slug] otomatis menyesuaikan desainnya tanpa menyentuh kode.",
  },
  {
    q: "Bagaimana alur kerja dua arah antara UMKM dan Kreator Lokal?",
    a: "Tersedia dua jalur yang saling terhubung: (1) UMKM membuat brief kebutuhan jasa lalu membandingkan kreator yang memenuhi syarat menggunakan metode SAW, atau (2) Kreator melihat Bursa Brief Terbuka di ruang kerjanya, mengirim proposal harga & estimasi hari, lalu UMKM meninjau dan menerima penawaran terbaik sebelum lanjut ke WhatsApp.",
  },
  {
    q: "Bagaimana cara kerja metode Simple Additive Weighting (SAW) bagi pengguna awam?",
    a: "Sistem menyaring kandidat yang memenuhi syarat wajib (kategori, ketersediaan kapasitas, dan tenggat waktu) terlebih dahulu. Setelah itu kriteria biaya dinormalkan dengan rumus min/x dan kriteria manfaat (rating, kualitas, kesesuaian karya) dengan rumus x/max ke skala 0–1, lalu dikalikan bobot prioritas Anda menjadi persentase kecocokan yang mudah dibaca.",
  },
  {
    q: "Apakah pemilik UMKM wajib memilih peringkat pertama dari rekomendasi sistem?",
    a: "Tidak wajib. Keputusan akhir sepenuhnya berada di tangan pemilik usaha. Jika memilih kandidat di luar peringkat #1, sistem hanya meminta alasan singkat minimal 10 karakter agar Buku Riwayat Keputusan tetap akuntabel dan dapat dievaluasi hasilnya.",
  },
  {
    q: "Mengapa akun baru belum langsung muncul di pencarian publik?",
    a: "Seluruh etalase UMKM dan profil kreator diperiksa terlebih dahulu oleh kurator admin untuk menjaga keaslian pelaku usaha lokal Semarang dan mencegah konten fiktif.",
  },
];

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

export function HowItWorksAndFaq() {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeRole, setActiveRole] = React.useState<WorkflowRoleId>("pembeli");
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);

  const currentWorkflow =
    ROLE_WORKFLOWS.find((r) => r.id === activeRole) ?? ROLE_WORKFLOWS[0];

  return (
    <section
      id="cara-kerja"
      aria-labelledby="steps-heading"
      className="py-16 lg:py-22 border-t border-[var(--color-rule)] bg-studio-clean scroll-mt-20"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }}
      />
      <div className="container-page space-y-14">
        {/* Part 1: Interactive 4-Role End-to-End Workflow Blueprint */}
        <div className="space-y-7">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-[60ch] space-y-2">
              <p className="caption-4 text-[var(--color-accent)] font-bold">
                Cara Kerja &amp; Alur Ekosistem (End-to-End Workflow)
              </p>
              <h2 id="steps-heading" className="heading-2 text-[var(--color-ink)]">
                Alur kerja jelas untuk setiap peran pengguna
              </h2>
              <p className="body-6 text-[var(--color-ink-2)]">
                Pilih peran di bawah untuk melihat bagaimana pembeli, pemilik UMKM, kreator jasa,
                dan kurator saling terhubung dari pencarian hingga kesepakatan.
              </p>
            </div>

            {/* Role Switcher Tabs with Recessed Inner-Well Dock + Cobalt Bevel Pill */}
            <div
              role="tablist"
              aria-label="Pilih alur kerja berdasarkan peran"
              className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-[12px] fx-inner-well"
            >
              {ROLE_WORKFLOWS.map((role) => {
                const Icon = role.icon;
                const selected = role.id === activeRole;
                return (
                  <button
                    key={role.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveRole(role.id)}
                    className={cn(
                      "relative inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 rounded-xl body-5 cursor-pointer transition-colors",
                      selected
                        ? "text-white font-bold"
                        : "text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                    )}
                  >
                    {selected && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : "workflow-role-pill"}
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl"
                        style={{ background: "var(--grad-attitude-3)" }}
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <Icon size={16} weight={selected ? "fill" : "duotone"} />
                      <span>{role.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Role Summary Banner + 4 Connected Workflow Cards */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentWorkflow.id}
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: prefersReduced ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4"
            >
              <div className="brutalist-card rounded-[12px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 max-w-[66ch]">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)] text-xs font-bold">
                    {currentWorkflow.badge}
                  </span>
                  <p className="body-2 text-[var(--color-ink)]">{currentWorkflow.summary}</p>
                </div>

                <Link
                  href={currentWorkflow.ctaHref}
                  className="btn btn--primary btn--sm shrink-0 self-start sm:self-auto"
                >
                  <span>{currentWorkflow.ctaLabel}</span>
                  <ArrowRight size={14} weight="bold" className="m-arrow" aria-hidden="true" />
                </Link>
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {currentWorkflow.steps.map((step, index) => (
                  <StaggerRevealItem index={index} key={step.num} className="h-full">
                    <li className="relative fx-offset-interactive rounded-[12px] p-5 h-full flex flex-col justify-between gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] fx-bevel-cobalt font-mono text-sm font-extrabold">
                            {step.num}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-[7px] fx-bevel-light text-xs font-semibold text-[var(--color-ink-2)]">
                            {step.phase}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <h3 className="title-2 text-[var(--color-ink)]">{step.title}</h3>
                          <p className="body-6 text-[var(--color-ink-2)]">{step.detail}</p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[var(--color-rule)] flex items-center justify-between text-xs font-semibold text-[var(--color-muted)]">
                        <span>Langkah {index + 1} dari 4</span>
                        {index < 3 ? (
                          <span className="text-[var(--color-accent)]">Lanjut ke 0{index + 2}</span>
                        ) : (
                          <span className="text-[var(--color-success)]">Siklus tuntas</span>
                        )}
                      </div>
                    </li>
                  </StaggerRevealItem>
                ))}
              </ol>
            </motion.div>
          </AnimatePresence>

          {/* End-to-End Architecture Flow Banner (Brutalist Midnight Stage + Frosted Glass Nodes) */}
          <div className="brutalist-stage rounded-[14px] p-6 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--color-navy-rule)] pb-4">
              <div>
                <p className="text-xs font-bold text-[var(--att-rose)]">Alur Ekosistem Terhubung</p>
                <h3 className="title-1 text-[var(--color-accent-ink)]">
                  Bagaimana tiga mesin Pasar Lokal Pintar bekerja berdampingan
                </h3>
              </div>
              <div className="flex items-center gap-3 text-[var(--att-rose)]">
                <span className="text-xs font-medium text-[var(--color-on-navy-muted)]">
                  Etalase Publik / Bursa Kreator / WhatsApp Langsung
                </span>
                <span className="brutalist-corner-plus hidden sm:inline-block" aria-hidden="true" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SYSTEM_FLOW_NODES.map((node, idx) => {
                const Icon = node.icon;
                return (
                  <div
                    key={node.title}
                    className="fx-glass-sheen rounded-[10px] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--att-rose)]">
                        <Icon size={16} weight="duotone" />
                        <span>{node.step}</span>
                      </span>
                      <span className="font-mono text-xs text-[var(--color-on-navy-muted)]">0{idx + 1}</span>
                    </div>
                    <p className="title-3 text-[var(--color-accent-ink)]">{node.title}</p>
                    <p className="text-xs leading-relaxed text-[var(--color-on-navy-muted)]">{node.detail}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4 Risk Reversal Guarantees (Brutalist 1px Grid) */}
          <div className="kpi-strip kpi-strip--4 border-[1.5px] border-[var(--brutal-ink-line)] shadow-[var(--fx-offset-hard-sm)] rounded-[12px]">
            {RISK_GUARANTEES.map((item) => (
              <div key={item.title} className="p-4 sm:p-5 flex items-start gap-3">
                <ShieldCheck
                  size={20}
                  weight="fill"
                  aria-hidden="true"
                  className="text-[var(--color-success)] shrink-0 mt-0.5"
                />
                <div className="space-y-0.5">
                  <p className="body-4 text-[var(--color-ink)]">{item.title}</p>
                  <p className="caption-4">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Part 2: Clean 12-Col FAQ Ledger */}
        <div className="pt-12 border-t border-[var(--color-rule)] grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-2.5 lg:sticky lg:top-24">
            <p className="caption-4 text-[var(--color-accent)] font-semibold">
              Panduan &amp; tata kelola
            </p>
            <h2 id="faq-heading" className="heading-2 text-[var(--color-ink)]">
              Pertanyaan yang sering diajukan
            </h2>
            <p className="body-6 text-[var(--color-ink-2)]">
              Penjelasan ringkas mengenai cara belanja via WhatsApp, paket tema toko tanpa coding,
              bursa kreator dua arah, dan rekomendasi SAW.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq((prev) => (prev === idx ? null : idx))}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer min-h-[54px] title-3 text-[var(--color-ink)] hover:text-[var(--color-accent)] transition-colors"
                  >
                    <span>{item.q}</span>
                    <CaretDown
                      size={18}
                      weight="bold"
                      aria-hidden="true"
                      className={cn(
                        "shrink-0 text-[var(--color-muted)] transition-transform duration-[var(--dur-in)] ease-[var(--ease-ui)] motion-reduce:transition-none",
                        isOpen && "rotate-180 text-[var(--color-accent)]"
                      )}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: prefersReduced ? 0 : -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: prefersReduced ? 0 : -4 }}
                        transition={{
                          duration: prefersReduced ? 0 : 0.2,
                          ease: [0.2, 0.8, 0.2, 1],
                        }}
                      >
                        <p className="pb-5 body-6 text-[var(--color-ink-2)] max-w-[65ch]">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
