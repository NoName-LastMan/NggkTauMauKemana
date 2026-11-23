"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CaretDown, ArrowUpRight, ShieldCheck } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const STEPS = [
  {
    num: "01",
    title: "Daftar dan verifikasi kurator",
    detail:
      "UMKM dan kreator lokal mendaftarkan profil usaha atau portofolio. Admin meninjau keaslian data sebelum tampil publik agar terpercaya.",
  },
  {
    num: "02",
    title: "Bagikan etalase atau ajukan kebutuhan",
    detail:
      "Bagikan tautan dan QR Code etalase kepada pembeli sekitar, atau ajukan kebutuhan foto, desain kemasan, maupun bahan baku supplier.",
  },
  {
    num: "03",
    title: "Bandingkan kandidat lalu sepakati langsung",
    detail:
      "Tetapkan fotografer, desainer, atau pemasok pilihan Anda beserta catatannya. Negosiasi harga dan pembayaran dilakukan langsung tanpa perantara.",
  },
];

const RISK_GUARANTEES = [
  {
    title: "Rp 0 potongan komisi",
    detail: "Pesanan dan negosiasi harga langsung terhubung ke WhatsApp pemilik usaha.",
  },
  {
    title: "Tanpa escrow atau checkout",
    detail: "Tidak ada penyimpanan dana atau kartu pembayaran di dalam platform.",
  },
  {
    title: "Kurasi verifikasi admin",
    detail: "Hanya UMKM dan kreator terverifikasi yang tayang di direktori publik.",
  },
  {
    title: "Kendali penuh pemilik",
    detail: "Skor SAW membantu analisis, keputusan akhir selalu berada di tangan Anda.",
  },
];

const FAQS = [
  {
    q: "Apakah pembeli bisa langsung membayar atau checkout di dalam web ini?",
    a: "Tidak. Pasar Lokal Pintar sengaja tidak menyediakan fitur keranjang, checkout, maupun escrow pembayaran. Tujuannya memperkenalkan produk UMKM dan menghubungkan calon pembeli atau kreator langsung ke kontak resmi pemilik usaha.",
  },
  {
    q: "Bagaimana cara kerja metode Simple Additive Weighting (SAW) bagi pengguna awam?",
    a: "Sistem terlebih dahulu menyaring kandidat yang memenuhi syarat wajib seperti kategori dan tenggat waktu. Setelah itu setiap kriteria seperti harga, rating, dan kesesuaian karya dinormalkan ke skala 0 sampai 1 lalu dikalikan bobot prioritas Anda.",
  },
  {
    q: "Apakah pemilik UMKM wajib memilih peringkat pertama dari rekomendasi sistem?",
    a: "Tidak wajib. Keputusan akhir sepenuhnya berada di tangan pemilik usaha. Jika memilih kandidat di luar peringkat teratas, sistem hanya meminta Anda menuliskan alasan singkat agar riwayat keputusan dapat dievaluasi kemudian.",
  },
  {
    q: "Mengapa akun baru belum langsung muncul di pencarian publik?",
    a: "Seluruh etalase UMKM dan profil kreator diperiksa terlebih dahulu oleh admin pengelola platform untuk menjaga keaslian data dan mencegah manipulasi ulasan.",
  },
  {
    q: "Apakah kreator bisa melihat data supplier dan stok internal UMKM?",
    a: "Tidak bisa. Hak akses dipisahkan ketat berdasarkan peran. Kreator hanya dapat mengelola portofolio sendiri dan menanggapi permintaan jasa yang masuk.",
  },
  {
    q: "Siapa saja pelaku ekonomi kreatif yang bisa bergabung?",
    a: "Lingkup platform difokuskan pada penyedia jasa lokal untuk kebutuhan UMKM, yaitu desain logo atau kemasan, fotografi produk, dan pembuatan konten promosi.",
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
  const prefersReduced = useReducedMotion();
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }}
      />
      <section
        aria-labelledby="steps-heading"
        className="py-20 lg:py-24 border-t border-[var(--color-rule)] bg-studio-clean"
      >
        <div className="container-page relative z-10 flex flex-col gap-10">
          <div className="max-w-[56ch] space-y-2">
            <h2 id="steps-heading" className="heading-2 text-[var(--color-ink)]">
              Tiga langkah ringkas tanpa kerumitan
            </h2>
            <p className="body-3 text-[var(--color-ink-2)]">
              Alur terstruktur dari pendaftaran terverifikasi hingga keputusan usaha yang rapi
              terdokumentasi.
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((step) => (
              <li
                key={step.num}
                className="surface-elevated p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--color-accent-subtle)] text-[var(--color-accent)] font-mono text-[var(--text-md)] font-semibold">
                    {step.num}
                  </span>
                  <h3 className="title-1 text-[var(--color-ink)]">{step.title}</h3>
                  <p className="body-6 text-[var(--color-ink-2)]">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        aria-labelledby="faq-heading"
        className="py-20 lg:py-24 border-t border-[var(--color-rule)] bg-studio-mist"
      >
        <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-3 lg:sticky lg:top-24">
            <h2 id="faq-heading" className="heading-2 text-[var(--color-ink)]">
              Pertanyaan yang sering diajukan
            </h2>
            <p className="body-6 text-[var(--color-ink-2)]">
              Penjelasan ringkas mengenai batasan transaksi, verifikasi akun, dan cara kerja
              rekomendasi SAW.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq((prev) => (prev === idx ? null : idx))}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer min-h-[52px] title-3 text-[var(--color-ink)] hover:text-[var(--color-accent)] transition-colors"
                  >
                    <span>{item.q}</span>
                    <CaretDown
                      size={18}
                      weight="regular"
                      aria-hidden="true"
                      className={cn(
                        "shrink-0 text-[var(--color-muted)] motion-safe:transition-transform motion-safe:duration-[var(--dur-short)] motion-safe:ease-[var(--ease-out)]",
                        isOpen && "rotate-180 text-[var(--color-accent)]"
                      )}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: prefersReduced ? 0 : -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: prefersReduced ? 0 : -4 }}
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                        }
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
      </section>

      {/* Risk Reversal Strip + Deep Ocean Navy Editorial Final Conversion Band */}
      <section aria-label="Jaminan tanpa risiko dan ajakan akhir" className="py-16 lg:py-20 px-4 sm:px-6 bg-studio-clean">
        <div className="container-page px-0 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {RISK_GUARANTEES.map((item) => (
              <div
                key={item.title}
                className="surface-card p-4 flex items-start gap-3"
              >
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent-subtle)] text-[var(--color-accent)]">
                  <ShieldCheck
                    size={18}
                    weight="fill"
                    aria-hidden="true"
                  />
                </span>
                <div className="space-y-0.5">
                  <p className="body-4 text-[var(--color-ink)]">{item.title}</p>
                  <p className="caption-4">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-[var(--radius-card)] bg-studio-indigo text-[var(--color-accent-ink)] p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-8 shadow-[var(--shadow-float)]">
            <div className="space-y-2.5 max-w-[54ch]">
              <h2 className="heading-2 text-[var(--color-accent-ink)]">
                Siap kenalkan usaha Anda ke warga{" "}
                <span className="text-[var(--color-accent-subtle)]">sekitar</span>?
              </h2>
              <p className="body-3 text-[var(--color-accent-subtle)]">
                Lihat katalog UMKM terverifikasi atau coba masuk memakai akun demo satu klik untuk
                merasakan ruang kerja UMKM, Kreator, dan Admin.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button
                href="/etalase"
                variant="secondary"
                size="lg"
                className="!bg-[var(--surface-elevated)] !text-[var(--color-ink)] !border-[var(--surface-elevated)]"
              >
                <span>Jelajahi Katalog UMKM</span>
                <ArrowUpRight size={18} weight="regular" aria-hidden="true" />
              </Button>
              <Button
                href="/masuk"
                variant="quiet"
                size="md"
                className="!text-[var(--color-accent-ink)] !border-[var(--color-rule-2)]"
              >
                Coba akun demo
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
