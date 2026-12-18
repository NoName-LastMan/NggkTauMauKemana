import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import { BrandMark } from "@/components/ui/BrandMark";

function DefaultFooterCtaBand() {
  return (
    <div className="py-12 lg:py-16 border-b border-[var(--color-navy-rule)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-7 space-y-3">
        <span className="bg-attitude-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-[var(--att-rose)]">
          <ShieldCheck size={14} weight="fill" aria-hidden="true" />
          <span>0% Potongan Komisi Selamanya</span>
        </span>
        <h2 className="heading-2 text-[var(--color-on-navy)] max-w-[24ch]">
          Buka toko digital usaha Anda dan pilih tema tampilan tanpa coding.
        </h2>
        <p className="body-6 text-[var(--color-on-navy-muted)] max-w-[54ch]">
          Pesanan terhubung langsung ke WhatsApp pemilik usaha, didukung direktori kreator
          produk Semarang dan asisten keputusan pintar metode SAW.
        </p>
      </div>

      <div className="lg:col-span-5 flex flex-col sm:flex-row lg:justify-end gap-3">
        <Link
          href="/daftar"
          className="btn min-h-[48px] px-6 bg-[var(--att-pearl)] text-[var(--att-midnight)] border-[var(--att-pearl)] hover:bg-[var(--color-paper-elevated)] no-underline font-bold"
        >
          <span>Buka Toko Gratis</span>
          <ArrowRight size={17} weight="bold" className="m-arrow" aria-hidden="true" />
        </Link>
        <Link
          href="/etalase"
          className="btn min-h-[48px] px-5 bg-[var(--color-navy-surface)] text-[var(--color-on-navy)] border-[var(--color-navy-rule)] hover:border-[var(--att-iris)] no-underline"
        >
          <span>Jelajahi Katalog</span>
        </Link>
      </div>
    </div>
  );
}

export function FooterMast({ ctaSlot }: { ctaSlot?: ReactNode } = {}) {
  const resolvedCta = ctaSlot === undefined ? <DefaultFooterCtaBand /> : ctaSlot;

  return (
    <footer className="mt-auto bg-studio-indigo text-[var(--color-on-navy)] no-print border-t border-[var(--color-navy-rule)]">
      <div className="container-page">
        {/* Row 1: Unified Marketplace Closing Band */}
        {resolvedCta}

        {/* Row 2: Directory & Governance */}
        <div className="py-10 lg:py-12 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 no-underline">
              <BrandMark size={34} />
              <span className="heading-5 text-[var(--color-on-navy)]">Pasar Lokal Pintar</span>
            </Link>
            <p className="body-6 text-[var(--color-on-navy-muted)] max-w-[44ch]">
              Marketplace lokal yang menghubungkan UMKM kuliner dan kriya Semarang dengan pembeli
              sekitar, fotografer produk, desainer kemasan, serta pemasok bahan baku.
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div className="space-y-2.5">
              <p className="body-4 text-[var(--color-on-navy)]">Belanja &amp; Jelajah</p>
              <ul className="space-y-2">
                <li>
                  <Link href="/" className="body-5 text-[var(--color-on-navy-muted)] hover:text-[var(--color-accent-ink)] link-draw">
                    Beranda Produk
                  </Link>
                </li>
                <li>
                  <Link href="/etalase" className="body-5 text-[var(--color-on-navy-muted)] hover:text-[var(--color-accent-ink)] link-draw">
                    Katalog UMKM
                  </Link>
                </li>
                <li>
                  <Link href="/dampak" className="body-5 text-[var(--color-on-navy-muted)] hover:text-[var(--color-accent-ink)] link-draw">
                    Laporan Dampak SDG 8
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="body-4 text-[var(--color-on-navy)]">Untuk UMKM &amp; Mitra</p>
              <ul className="space-y-2">
                <li>
                  <Link href="/untuk-umkm" className="body-5 text-[var(--color-on-navy-muted)] hover:text-[var(--color-accent-ink)] link-draw">
                    Halaman Khusus UMKM
                  </Link>
                </li>
                <li>
                  <Link href="/kreator-lokal" className="body-5 text-[var(--color-on-navy-muted)] hover:text-[var(--color-accent-ink)] link-draw">
                    Galeri Kreator Lokal
                  </Link>
                </li>
                <li>
                  <Link href="/untuk-umkm#simulasi-saw" className="body-5 text-[var(--color-on-navy-muted)] hover:text-[var(--color-accent-ink)] link-draw">
                    Simulasi Pilih Mitra (SAW)
                  </Link>
                </li>
                <li>
                  <Link href="/masuk" className="body-5 text-[var(--color-on-navy-muted)] hover:text-[var(--color-accent-ink)] link-draw">
                    Masuk Akun
                  </Link>
                </li>
                <li>
                  <Link href="/daftar" className="body-5 text-[var(--color-on-navy-muted)] hover:text-[var(--color-accent-ink)] link-draw">
                    Buka Toko Gratis
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="body-4 text-[var(--color-on-navy)]">Informasi</p>
              <ul className="space-y-2">
                <li>
                  <Link href="/privasi" className="body-5 text-[var(--color-on-navy-muted)] hover:text-[var(--color-accent-ink)] link-draw">
                    Kebijakan Privasi
                  </Link>
                </li>
                <li>
                  <Link href="/ketentuan" className="body-5 text-[var(--color-on-navy-muted)] hover:text-[var(--color-accent-ink)] link-draw">
                    Ketentuan Layanan
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="py-5 border-t border-[var(--color-navy-rule)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--color-on-navy-muted)]">
          <p>Pasar Lokal Pintar, Pemberdayaan Ekonomi &amp; Digitalisasi UMKM Lokal (SDG 8).</p>
          <p data-credits="local">Fotografi lokal kurasi mitra Pasar Lokal Pintar.</p>
        </div>
      </div>
    </footer>
  );
}
