import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";

export function CategoryBentoGrid() {
  return (
    <section
      aria-labelledby="bento-heading"
      className="py-20 lg:py-28 bg-studio-clean"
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
                <h3 className="title-1 text-[var(--color-ink)]">Fashion, wastra, dan tenun lokal</h3>
                <p className="body-6 text-[var(--color-ink-2)]">
                  Pengrajin kain tenun, busana linen, dan pewarna alam tampil dengan foto detail
                  tekstur bahan.
                </p>
              </div>
              <Link
                href="/etalase?kategori=fashion-wastra"
                className="btn btn--secondary btn--sm shrink-0"
              >
                <span>Lihat kategori</span>
                <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* 4-column Minuman & Kopi Photo Card (Cohesive Editorial Grid) */}
          <article className="md:col-span-4 surface-interactive overflow-hidden flex flex-col">
            <div className="relative aspect-[4/3] md:aspect-auto md:flex-1 min-h-[220px] overflow-hidden bg-[var(--color-paper-3)]">
              <Image
                src="/images/hero-umkm-kopi.jpg"
                alt="Minuman kopi susu gula aren dan roti panggang hangat buatan kedai lokal"
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="p-5 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <h3 className="title-2 text-[var(--color-ink)]">Kopi, minuman, dan roti pagi</h3>
                <p className="body-6 text-[var(--color-ink-2)]">
                  Kedai kopi rumahan, roti panggang hangat, dan jajanan pasar yang bisa dipesan
                  langsung ke pemiliknya.
                </p>
              </div>
              <Link
                href="/etalase?kategori=minuman-kopi"
                className="inline-flex items-center gap-1 caption-4 text-[var(--color-accent)] hover:underline"
              >
                <span>Jelajahi kopi &amp; minuman</span>
                <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
              </Link>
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
                <h3 className="title-2 text-[var(--color-ink)]">Kuliner dan olahan rumahan</h3>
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
                <h3 className="title-2 text-[var(--color-ink)]">Kriya dan kerajinan tangan</h3>
                <p className="body-6 text-[var(--color-ink-2)]">
                  Anyaman rotan, keramik, kulit jahit tangan, dan aksesori lokal siap terhubung ke
                  pembeli.
                </p>
              </div>
              <Link
                href="/etalase?kategori=kriya-kerajinan"
                className="inline-flex items-center gap-1 caption-4 text-[var(--color-accent)] hover:underline"
              >
                <span>Jelajahi kriya</span>
                <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
              </Link>
            </div>
          </article>

          <article className="md:col-span-4 surface-interactive overflow-hidden flex flex-col">
            <div className="relative aspect-[4/3] overflow-hidden bg-[var(--color-paper-3)]">
              <Image
                src="/images/creator-packaging-design.jpg"
                alt="Contoh rancangan kemasan kopi, label cetak, dan foto produk buatan kreator lokal"
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <h3 className="title-2 text-[var(--color-ink)]">Jasa foto, kemasan, dan promosi</h3>
                <p className="body-6 text-[var(--color-ink-2)]">
                  Fotografer produk, desainer logo, dan pembuat konten di kota yang sama untuk bantu
                  dagangan tampil makin meyakinkan.
                </p>
              </div>
              <Link
                href="/kreator-lokal"
                className="inline-flex items-center gap-1 caption-4 text-[var(--color-accent)] hover:underline"
              >
                <span>Jelajahi galeri kreator lokal</span>
                <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
