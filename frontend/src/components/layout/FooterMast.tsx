import Link from "next/link";
import { ArrowRight, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import { BrandMark } from "@/components/ui/BrandMark";

export function FooterMast() {
  return (
    <footer className="mt-auto bg-studio-indigo text-[var(--color-on-navy)] no-print border-t border-[var(--color-navy-rule)]">
      <div className="container-page">
        {/* Row 1: Closing Band */}
        <div className="py-12 lg:py-16 border-b border-[var(--color-navy-rule)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="bg-attitude-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-[var(--att-rose)]">
              <ShieldCheck size={14} weight="fill" aria-hidden="true" />
              <span>0% Komisi Platform &bull; Langsung ke Kreator Lokal</span>
            </span>
            <h2 className="heading-2 text-[var(--color-on-navy)] max-w-[24ch]">
              Bantu usaha UMKM naik level bersama kreator kreatif lokal.
            </h2>
            <p className="body-6 text-[var(--color-on-navy-muted)] max-w-[54ch]">
              Mulai dari foto produk, logo, desain kemasan, sampai konten promosi — pilih paket jasa
              atau ajukan brief sesuai anggaran usahamu.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:justify-end gap-3">
            <Link
              href="/daftar"
              className="btn min-h-[48px] px-6 bg-[var(--att-pearl)] text-[var(--att-midnight)] border-[var(--att-pearl)] hover:bg-[var(--color-paper-elevated)] no-underline font-bold"
            >
              <span>Daftar Gratis</span>
              <ArrowRight size={17} weight="bold" className="m-arrow" aria-hidden="true" />
            </Link>
            <Link
              href="/jasa"
              className="btn min-h-[48px] px-5 bg-[var(--color-navy-surface)] text-[var(--color-on-navy)] border-[var(--color-navy-rule)] hover:border-[var(--att-iris)] no-underline"
            >
              <span>Lihat Katalog Jasa</span>
            </Link>
          </div>
        </div>

        {/* Row 2: Compact Links */}
        <div className="py-10 lg:py-12 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 no-underline">
              <BrandMark size={34} />
              <span className="heading-5 text-[var(--color-on-navy)]">Pasar Lokal Pintar</span>
            </Link>
            <p className="body-6 text-[var(--color-on-navy-muted)] max-w-[44ch]">
              Platform kolaborasi yang mempertemukan UMKM dengan kreator kreatif lokal terverifikasi
              untuk meningkatkan daya saing digital dan ekonomi daerah (SDG 8).
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div className="space-y-2.5">
              <p className="body-4 text-[var(--color-on-navy)]">Jelajah</p>
              <ul className="space-y-2">
                <li>
                  <Link href="/jasa" className="body-5 text-[var(--color-on-navy-muted)] hover:text-[var(--color-accent-ink)] link-draw">
                    Katalog Jasa Kreator
                  </Link>
                </li>
                <li>
                  <Link href="/#cara-kerja" className="body-5 text-[var(--color-on-navy-muted)] hover:text-[var(--color-accent-ink)] link-draw">
                    Cara Kerja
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
              <p className="body-4 text-[var(--color-on-navy)]">Mulai Bergabung</p>
              <ul className="space-y-2">
                <li>
                  <Link href="/masuk" className="body-5 text-[var(--color-on-navy-muted)] hover:text-[var(--color-accent-ink)] link-draw">
                    Masuk Akun
                  </Link>
                </li>
                <li>
                  <Link href="/daftar" className="body-5 text-[var(--color-on-navy-muted)] hover:text-[var(--color-accent-ink)] link-draw">
                    Daftar UMKM / Kreator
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
          <p>Pasar Lokal Pintar — Membantu UMKM Naik Level Bersama Kreator Lokal (SDG 8).</p>
          <p data-credits="local">Kurasi portofolio &amp; jasa kreator lokal terverifikasi.</p>
        </div>
      </div>
    </footer>
  );
}
