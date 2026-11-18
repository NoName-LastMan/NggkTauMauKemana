import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";

export function CategoryBentoGrid() {
  return (
    <section
      aria-labelledby="bento-heading"
      className="py-20 lg:py-28 border-t border-[var(--color-rule)] bg-[var(--color-paper-2)]"
    >
      <div className="container-page flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h2 id="bento-heading" className="heading-2 text-[var(--color-ink)] max-w-[24ch]">
            Ragam usaha lokal dan jasa kreatif dalam satu ekosistem
          </h2>
          <p className="body-5 text-[var(--color-ink-2)] max-w-[38ch]">
            Terfokus pada usaha kuliner, minuman, wastra, kriya, serta kreator pendukung UMKM di
            wilayah kota atau kabupaten yang sama.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Lead 8-column visual bento cell */}
          <article className="md:col-span-8 rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper)] flex flex-col">
            <div className="relative aspect-[16/9] min-h-[260px]">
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
                <h3 className="title-1 text-[var(--color-ink)]">Fashion, Wastra, dan Kriya Lokal</h3>
                <p className="body-6 text-[var(--color-ink-2)]">
                  Pengrajin kain tenun, tas kanvas, kulit jahit tangan, dan rotan tampil dengan foto
                  detail bahan.
                </p>
              </div>
              <Link
                href="/etalase?kategori=fashion-wastra"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] text-[var(--color-ink)] body-4 no-underline shrink-0 hover:bg-[var(--color-paper-2)] transition-colors duration-[var(--dur-short)] ease-[var(--ease-out)]"
              >
                <span>Lihat Kategori</span>
                <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* 4-column typographic bento cell */}
          <article className="md:col-span-4 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-ink)] text-[var(--color-paper)] p-6 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <h3 className="heading-4 text-[var(--color-paper)]">
                Disaring dulu, baru dihitung
              </h3>
              <p className="body-6 text-[var(--color-paper-2)]">
                Alternatif yang tidak memenuhi syarat wajib seperti kategori jasa atau kapasitas
                waktu sebelum tenggat langsung dikeluarkan di awal, bukan diberi skor rendah.
              </p>
            </div>
            <div className="pt-4 border-t border-[var(--color-ink-2)] flex items-center justify-between">
              <span className="font-mono text-[var(--text-sm)] text-[var(--color-paper-2)]">
                Aturan Bisnis BR-01
              </span>
              <span className="font-mono text-[var(--text-lg)] font-semibold text-[var(--color-accent-ink)]">
                100% Transparan
              </span>
            </div>
          </article>

          {/* Bottom 4 + 4 + 4 mixed cells */}
          <article className="md:col-span-4 rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper)] flex flex-col">
            <div className="relative aspect-[4/3]">
              <Image
                src="/images/umkm-kuliner-sambal.jpg"
                alt="Toples kaca sambal rumahan dan kacang bawang daun jeruk di meja terang"
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="p-5 space-y-1.5">
              <h3 className="title-2 text-[var(--color-ink)]">Kuliner &amp; Olahan Rumahan</h3>
              <p className="body-6 text-[var(--color-ink-2)]">
                Dari sambal botolan, roti pagi, hingga camilan kemasan siap dibagikan ke warga.
              </p>
            </div>
          </article>

          <article className="md:col-span-4 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <h3 className="title-1 text-[var(--color-ink)]">Jasa Kreator Spesifik UMKM</h3>
              <p className="body-6 text-[var(--color-ink-2)]">
                Ruang lingkup sengaja difokuskan pada tiga kebutuhan mendesak usaha kecil: desain
                logo atau kemasan, foto produk, dan konten promosi.
              </p>
            </div>
            <dl className="grid grid-cols-3 gap-2 pt-4 border-t border-[var(--color-rule)]">
              <div>
                <dt className="caption-4">Logo</dt>
                <dd className="body-4 text-[var(--color-ink)]">Kemasan</dd>
              </div>
              <div>
                <dt className="caption-4">Foto</dt>
                <dd className="body-4 text-[var(--color-ink)]">Katalog</dd>
              </div>
              <div>
                <dt className="caption-4">Konten</dt>
                <dd className="body-4 text-[var(--color-ink)]">Promosi</dd>
              </div>
            </dl>
          </article>

          <article className="md:col-span-4 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <h3 className="title-1 text-[var(--color-ink)]">Alasan Tertulis Bila Berbeda</h3>
              <p className="body-6 text-[var(--color-ink-2)]">
                Rekomendasi sistem bukan perintah mutlak. Pemilik usaha bebas memilih kandidat lain
                dengan mencatat alasan agar mudah dievaluasi kemudian.
              </p>
            </div>
            <Link
              href="/masuk"
              className="inline-flex items-center gap-1.5 min-h-[44px] text-[var(--color-accent)] body-4 hover:underline"
            >
              <span>Coba Alur Keputusan di Ruang Kerja</span>
              <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}

