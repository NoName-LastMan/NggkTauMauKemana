import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";

export function CategoryBentoGrid() {
  return (
    <section
      aria-labelledby="bento-heading"
      className="py-20 lg:py-28 border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] paper-grain"
    >
      <div className="container-page relative z-10 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h2 id="bento-heading" className="heading-2 text-[var(--color-ink)] max-w-[22ch]">
            Usaha lokal dan jasa kreatif dalam satu ruang
          </h2>
          <p className="body-5 text-[var(--color-ink-2)] max-w-[38ch]">
            Terfokus pada usaha kuliner, minuman, wastra, kriya, serta kreator pendukung UMKM di
            wilayah kota atau kabupaten yang sama.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Lead 8-column visual bento cell */}
          <article className="md:col-span-8 surface-interactive overflow-hidden flex flex-col">
            <div className="relative aspect-[16/9] min-h-[260px] overflow-hidden bg-[var(--color-paper-3)]">
              <Image
                src="/images/umkm-batik-tenun.jpg"
                alt="Bengkel busana linen dan kain tenun pewarna alam lokal di samping rak kayu dan alat tenun"
                fill
                sizes="(min-width: 768px) 66vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="title-1 text-[var(--color-ink)]">Fashion, Wastra, dan Tenun Lokal</h3>
                <p className="body-6 text-[var(--color-ink-2)]">
                  Pengrajin kain tenun, busana linen, dan pewarna alam tampil dengan foto detail
                  tekstur bahan.
                </p>
              </div>
              <Link
                href="/etalase?kategori=fashion-wastra"
                className="btn btn--secondary btn--sm shrink-0"
              >
                <span>Lihat Kategori</span>
                <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* 4-column Dark Editorial Pipeline Diagram Card */}
          <article className="md:col-span-4 rounded-[var(--radius-card)] border border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-paper)] p-6 flex flex-col justify-between gap-6 shadow-[var(--shadow-elevated)]">
            <div className="space-y-3">
              <h3 className="heading-4 font-editorial text-[var(--color-paper)]">
                Disaring dulu, baru dihitung
              </h3>
              <p className="body-6 text-[var(--color-paper-2)]">
                Kandidat yang tidak memenuhi kategori jasa atau kapasitas tenggat langsung
                dikeluarkan di tahap awal, bukan disamarkan dengan skor rendah.
              </p>
            </div>

            {/* Precision 3-stage SVG decision flow */}
            <div className="rounded-[10px] border border-[var(--color-ink-2)] bg-[var(--color-ink-2)] p-4">
              <svg
                viewBox="0 0 280 98"
                className="w-full h-auto text-[var(--color-paper)]"
                role="img"
                aria-label="Diagram alur 3 langkah: Saring syarat wajib, normalisasi SAW, lalu keputusan pemilik usaha"
              >
                <g fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2">
                  <line x1="20" y1="22" x2="20" y2="76" strokeDasharray="3 3" />
                </g>
                <circle cx="20" cy="20" r="6" fill="var(--color-accent)" />
                <text x="36" y="18" fill="currentColor" fontSize="11" fontWeight="600">
                  01. Saring Syarat Wajib
                </text>
                <text x="36" y="31" fill="currentColor" fillOpacity="0.72" fontSize="9.5">
                  Kategori cocok dan tersedia sebelum tenggat
                </text>

                <circle cx="20" cy="50" r="6" fill="var(--color-amber)" />
                <text x="36" y="48" fill="currentColor" fontSize="11" fontWeight="600">
                  02. Normalisasi dan Bobot SAW
                </text>
                <text x="36" y="61" fill="currentColor" fillOpacity="0.72" fontSize="9.5">
                  Cost (min/x) dan Benefit (x/max) terbuka
                </text>

                <circle cx="20" cy="80" r="6" fill="var(--color-paper)" />
                <text x="36" y="78" fill="currentColor" fontSize="11" fontWeight="600">
                  03. Keputusan Tetap di Pemilik
                </text>
                <text x="36" y="91" fill="currentColor" fillOpacity="0.72" fontSize="9.5">
                  Tercatat rapi lengkap dengan alasan
                </text>
              </svg>
            </div>
          </article>

          {/* Bottom 4 + 4 + 4 mixed cells */}
          <article className="md:col-span-4 surface-interactive overflow-hidden flex flex-col">
            <div className="relative aspect-[4/3] overflow-hidden bg-[var(--color-paper-3)]">
              <Image
                src="/images/umkm-kuliner-sambal.jpg"
                alt="Toples kaca sambal rumahan dan kacang bawang daun jeruk di meja terang"
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <h3 className="title-2 text-[var(--color-ink)]">Kuliner &amp; Olahan Rumahan</h3>
                <p className="body-6 text-[var(--color-ink-2)]">
                  Dari sambal botolan, roti pagi, hingga camilan kemasan siap dibagikan ke warga.
                </p>
              </div>
              <Link
                href="/etalase?kategori=kuliner"
                className="inline-flex items-center gap-1 caption-4 text-[var(--color-accent)] hover:underline"
              >
                <span>Jelajahi kuliner</span>
                <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
              </Link>
            </div>
          </article>

          <article className="md:col-span-4 surface-interactive overflow-hidden flex flex-col">
            <div className="relative aspect-[4/3] overflow-hidden bg-[var(--color-paper-3)]">
              <Image
                src="/images/umkm-kriya-fashion.jpg"
                alt="Kerajinan tas kanvas, kulit jahit tangan, dan anyaman rotan karya pengrajin lokal"
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <h3 className="title-2 text-[var(--color-ink)]">Kriya &amp; Kerajinan Tangan</h3>
                <p className="body-6 text-[var(--color-ink-2)]">
                  Anyaman rotan, keramik, kulit jahit tangan, dan aksesori lokal siap terhubung ke
                  pembeli.
                </p>
              </div>
              <Link
                href="/etalase?kategori=kriya"
                className="inline-flex items-center gap-1 caption-4 text-[var(--color-accent)] hover:underline"
              >
                <span>Jelajahi kriya</span>
                <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
              </Link>
            </div>
          </article>

          <article className="md:col-span-4 surface-card p-6 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <h3 className="title-1 text-[var(--color-ink)]">
                Alasan Tertulis Bila Berbeda dari Saran
              </h3>
              <p className="body-6 text-[var(--color-ink-2)]">
                Rekomendasi sistem bukan perintah mutlak. Pemilik usaha bebas memilih kandidat lain
                sambil mencatat alasan agar riwayat keputusan mudah dievaluasi kemudian.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-[var(--color-rule)]">
              <dl className="grid grid-cols-3 gap-2">
                <div>
                  <dt className="caption-4">Logo</dt>
                  <dd className="body-5 text-[var(--color-ink)]">Kemasan</dd>
                </div>
                <div>
                  <dt className="caption-4">Foto</dt>
                  <dd className="body-5 text-[var(--color-ink)]">Katalog</dd>
                </div>
                <div>
                  <dt className="caption-4">Konten</dt>
                  <dd className="body-5 text-[var(--color-ink)]">Promosi</dd>
                </div>
              </dl>
              <Link
                href="/masuk"
                className="inline-flex items-center gap-1.5 min-h-[36px] text-[var(--color-accent)] body-4 hover:underline"
              >
                <span>Coba Alur di Ruang Kerja</span>
                <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
