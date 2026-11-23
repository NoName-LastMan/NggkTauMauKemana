import Link from "next/link";
import { BrandMark } from "@/components/ui/BrandMark";

export function FooterMast() {
  return (
    <footer className="mt-auto border-t border-[var(--color-rule)] bg-studio-mist py-14 no-print">
      <div className="container-page relative z-10 flex flex-col gap-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 no-underline">
              <BrandMark size={34} />
              <span className="heading-5 font-editorial text-[var(--color-ink)]">
                Pasar Lokal Pintar
              </span>
            </Link>
            <p className="body-6 text-[var(--color-ink-2)] max-w-[44ch]">
              Penghubung warung dan UMKM lokal dengan warga sekitar, fotografer produk, desainer
              kemasan, serta pemasok bahan baku. Semua pesanan dan pembayaran disepakati langsung
              antar pihak tanpa potongan komisi.
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6">
            <div className="space-y-2.5">
              <p className="body-4 text-[var(--color-ink)]">Jelajah Publik</p>
              <ul className="space-y-1.5">
                <li>
                  <Link href="/etalase" className="body-5 text-[var(--color-ink-2)] hover:text-[var(--color-ink)]">
                    Katalog UMKM
                  </Link>
                </li>
                <li>
                  <Link href="/kreator-lokal" className="body-5 text-[var(--color-ink-2)] hover:text-[var(--color-ink)]">
                    Galeri Kreator Lokal
                  </Link>
                </li>
                <li>
                  <Link href="/dampak" className="body-5 text-[var(--color-ink-2)] hover:text-[var(--color-ink)]">
                    Data Dampak Lokal
                  </Link>
                </li>
                <li>
                  <Link href="/#simulasi-saw" className="body-5 text-[var(--color-ink-2)] hover:text-[var(--color-ink)]">
                    Simulasi Pilih Mitra
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="body-4 text-[var(--color-ink)]">Akses Peran</p>
              <ul className="space-y-1.5">
                <li>
                  <Link href="/masuk" className="body-5 text-[var(--color-ink-2)] hover:text-[var(--color-ink)]">
                    Masuk Akun
                  </Link>
                </li>
                <li>
                  <Link href="/daftar" className="body-5 text-[var(--color-ink-2)] hover:text-[var(--color-ink)]">
                    Daftar UMKM / Kreator
                  </Link>
                </li>
                <li>
                  <Link href="/umkm" className="body-5 text-[var(--color-ink-2)] hover:text-[var(--color-ink)]">
                    Ruang Kerja UMKM
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="body-4 text-[var(--color-ink)]">Tata Kelola</p>
              <ul className="space-y-1.5">
                <li>
                  <Link href="/privasi" className="body-5 text-[var(--color-ink-2)] hover:text-[var(--color-ink)]">
                    Kebijakan Privasi
                  </Link>
                </li>
                <li>
                  <Link href="/ketentuan" className="body-5 text-[var(--color-ink-2)] hover:text-[var(--color-ink)]">
                    Ketentuan Layanan
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[var(--color-rule)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 caption-2">
          <p>
            Disusun untuk Lomba Web Application Techcomfest 2027, Subtema Ekonomi &amp; Pemberdayaan
            Digital (SDG 8).
          </p>
          <p data-credits="local">Fotografi lokal dibuat khusus untuk Pasar Lokal Pintar.</p>
        </div>
      </div>
    </footer>
  );
}
