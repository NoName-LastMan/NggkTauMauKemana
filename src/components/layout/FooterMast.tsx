import Link from "next/link";

export function FooterMast() {
  return (
    <footer className="mt-auto border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] py-14">
      <div className="container-page flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-lg">
            <p className="heading-4 text-[var(--color-ink)]">Pasar Lokal Pintar</p>
            <p className="body-6 text-[var(--color-ink-2)]">
              Aplikasi penghubung UMKM lokal, pembeli sekitar, dan pelaku ekonomi kreatif dengan
              rekomendasi metode Simple Additive Weighting yang dapat ditelusuri. Kesepakatan dan
              pembayaran dilakukan langsung antar pihak di luar sistem.
            </p>
          </div>

          <nav aria-label="Tautan bawah" className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/etalase"
              className="body-5 text-[var(--color-ink-2)] hover:text-[var(--color-ink)] min-h-[44px] inline-flex items-center"
            >
              Etalase Publik
            </Link>
            <Link
              href="/dampak"
              className="body-5 text-[var(--color-ink-2)] hover:text-[var(--color-ink)] min-h-[44px] inline-flex items-center"
            >
              Dampak Lokal
            </Link>
            <Link
              href="/masuk"
              className="body-5 text-[var(--color-ink-2)] hover:text-[var(--color-ink)] min-h-[44px] inline-flex items-center"
            >
              Masuk
            </Link>
            <Link
              href="/privasi"
              className="body-5 text-[var(--color-ink-2)] hover:text-[var(--color-ink)] min-h-[44px] inline-flex items-center"
            >
              Kebijakan Privasi
            </Link>
            <Link
              href="/ketentuan"
              className="body-5 text-[var(--color-ink-2)] hover:text-[var(--color-ink)] min-h-[44px] inline-flex items-center"
            >
              Ketentuan Layanan
            </Link>
          </nav>
        </div>

        <div className="pt-6 border-t border-[var(--color-rule)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 caption-2">
          <p>
            Disusun untuk Lomba Web Application Techcomfest 2027, Subtema Ekonomi dan Pemberdayaan
            Digital (SDG 8).
          </p>
          <p data-credits="local">Fotografi lokal dibuat khusus untuk demonstrasi Pasar Lokal Pintar.</p>
        </div>
      </div>
    </footer>
  );
}

