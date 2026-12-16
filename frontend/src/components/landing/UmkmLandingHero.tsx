import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Palette,
  SlidersHorizontal,
  Storefront,
} from "@phosphor-icons/react/dist/ssr";

interface UmkmHeroMetrics {
  umkmCount: number;
  kreatorCount: number;
  keputusanCount: number;
}

export function UmkmLandingHero({
  metrics,
  workspaceHref,
}: {
  metrics: UmkmHeroMetrics;
  workspaceHref?: string | null;
}) {
  return (
    <section
      aria-labelledby="umkm-hero-heading"
      className="fx-paper-grain pt-4 pb-8 lg:pt-6 lg:pb-10 border-b border-[var(--color-rule)]"
    >
      <div className="container-page">
        <div className="brutalist-stage rounded-[14px] overflow-hidden">
          <div className="px-5 sm:px-8 py-2.5 border-b border-[var(--color-navy-rule)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 bg-[var(--brutal-citron)] shrink-0"
              />
              <span className="font-mono text-xs font-bold text-[var(--att-pearl)] truncate">
                Ruang Khusus UMKM &amp; Kreator Lokal Semarang
              </span>
            </div>
            <span className="brutalist-corner-plus shrink-0" aria-hidden="true" />
          </div>

          <div className="p-6 sm:p-8 lg:p-10 space-y-6">
            <div className="max-w-3xl space-y-4">
              <h1
                id="umkm-hero-heading"
                className="heading-1 text-[var(--color-accent-ink)] leading-[1.08]"
              >
                Buka toko digital{" "}
                <span className="inline-block px-2.5 py-0.5 rounded-[8px] fx-citron-badge font-extrabold">
                  0% komisi,
                </span>{" "}
                naik kelas bareng kreator &amp; data SAW.
              </h1>

              <p className="body-2 text-[var(--color-on-navy-muted)] max-w-[58ch]">
                Bangun etalase toko tanpa coding dengan 10 pilihan tema, cetak poster QR meja kasir,
                kolaborasi foto &amp; kemasan bersama kreator Semarang, dan pilih mitra secara
                objektif lewat metode SAW.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {workspaceHref ? (
                  <Link
                    href={workspaceHref}
                    className="btn min-h-[46px] px-5 rounded-[10px] bg-[var(--att-pearl)] text-[var(--att-midnight)] fx-offset-interactive fx-bevel-light font-bold no-underline"
                  >
                    <Storefront size={16} weight="bold" aria-hidden="true" />
                    <span>Buka Dashboard Saya</span>
                    <ArrowRight size={16} weight="bold" className="m-arrow" aria-hidden="true" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/daftar"
                      className="btn min-h-[46px] px-5 rounded-[10px] bg-[var(--att-pearl)] text-[var(--att-midnight)] fx-offset-interactive fx-bevel-light font-bold no-underline"
                    >
                      <span>Buka Toko Gratis</span>
                      <ArrowRight size={16} weight="bold" className="m-arrow" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/masuk"
                      className="btn min-h-[46px] px-4 rounded-[10px] fx-glass-sheen text-[var(--color-on-navy)] hover:bg-[var(--color-navy-surface-2)] font-semibold no-underline"
                    >
                      <span>Coba Akun Demo</span>
                    </Link>
                  </>
                )}

                <Link
                  href="/kreator-lokal"
                  className="btn min-h-[46px] px-4 rounded-[10px] fx-glass-sheen text-[var(--color-on-navy)] hover:bg-[var(--color-navy-surface-2)] font-semibold no-underline"
                >
                  <Palette size={16} weight="bold" aria-hidden="true" />
                  <span>Lihat Galeri Kreator Lokal</span>
                </Link>

                <Link
                  href="#simulasi-saw"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[var(--att-rose)] hover:underline no-underline"
                >
                  <SlidersHorizontal size={15} weight="bold" aria-hidden="true" />
                  <span>Coba Simulasi SAW</span>
                </Link>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-3 rounded-[10px] fx-inner-well-dark divide-y sm:divide-y-0 sm:divide-x divide-[var(--color-navy-rule)] overflow-hidden max-w-2xl">
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-xs font-medium text-[var(--color-on-navy-muted)]">
                    Gerai UMKM Aktif
                  </dt>
                  <ArrowUpRight size={13} weight="bold" className="text-[var(--att-rose)]" aria-hidden="true" />
                </div>
                <dd className="title-1 font-mono font-extrabold num text-[var(--color-accent-ink)] mt-1">
                  {metrics.umkmCount}
                </dd>
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-xs font-medium text-[var(--color-on-navy-muted)]">
                    Kreator Terverifikasi
                  </dt>
                  <ArrowUpRight size={13} weight="bold" className="text-[var(--att-rose)]" aria-hidden="true" />
                </div>
                <dd className="title-1 font-mono font-extrabold num text-[var(--att-rose)] mt-1">
                  {metrics.kreatorCount}
                </dd>
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-xs font-medium text-[var(--color-on-navy-muted)]">
                    Keputusan SAW Tercatat
                  </dt>
                  <ArrowUpRight size={13} weight="bold" className="text-[var(--att-rose)]" aria-hidden="true" />
                </div>
                <dd className="title-1 font-mono font-extrabold num text-[var(--color-accent-ink)] mt-1">
                  {metrics.keputusanCount}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

