import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin, WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { buildWhatsAppOrderHref, formatRupiah } from "@/lib/validators";
import type { ApiUmkm } from "@/lib/api-client";

interface FeaturedProductPick {
  id: string;
  nama: string;
  harga: number;
  foto: string;
  umkmNama: string;
  umkmSlug: string;
  lokasiNama: string;
  kategoriNama: string;
  kontak: string;
}

const PRIORITY_SLUGS = [
  "kopi-roti-senja",
  "lumpia-bu-tini",
  "teh-melati-nira",
  "jamu-rempah-sekar",
  "kue-pasar-mbak-yuni",
  "bandeng-presto-slamet",
  "keramik-tanah-ungaran",
  "kulit-jahit-pandean",
];

function pickWeeklyProducts(umkms: ApiUmkm[]): FeaturedProductPick[] {
  const picks: FeaturedProductPick[] = [];
  const usedStoreIds = new Set<string>();

  const ordered = [
    ...PRIORITY_SLUGS.map((slug) => umkms.find((u) => u.slug === slug)).filter(
      (u): u is ApiUmkm => Boolean(u)
    ),
    ...umkms,
  ];

  for (const u of ordered) {
    if (picks.length >= 8) break;
    if (usedStoreIds.has(u.id)) continue;
    const prod = (u.produk || []).find((p) => p.tersedia && p.harga > 0);
    if (!prod) continue;
    usedStoreIds.add(u.id);
    picks.push({
      id: prod.id,
      nama: prod.nama,
      harga: prod.harga,
      foto: prod.foto || u.fotoSampul,
      umkmNama: u.namaUsaha,
      umkmSlug: u.slug,
      lokasiNama: u.lokasi?.nama || "Kota Semarang",
      kategoriNama: u.kategori?.nama || "UMKM Lokal",
      kontak: u.kontak,
    });
  }

  return picks;
}

export function WeeklyFeaturedProducts({ items }: { items: ApiUmkm[] }) {
  const picks = pickWeeklyProducts(items);
  if (picks.length === 0) return null;

  return (
    <section
      aria-labelledby="weekly-products-heading"
      className="py-16 lg:py-22 border-t border-[var(--color-rule)] bg-studio-clean"
    >
      <div className="container-page relative z-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-[58ch]">
            <p className="caption-4 text-[var(--color-accent)] font-semibold">
              Menu dan karya paling dicari minggu ini
            </p>
            <h2 id="weekly-products-heading" className="heading-2 text-[var(--color-ink)]">
              Produk pilihan warga Semarang
            </h2>
            <p className="body-5 text-[var(--color-ink-2)]">
              Pesan langsung ke nomor WhatsApp pemilik gerai tanpa potongan aplikasi atau biaya
              tambahan.
            </p>
          </div>
          <Link href="/etalase" className="btn btn--secondary btn--sm self-start md:self-auto shrink-0">
            <span>Jelajahi semua produk</span>
            <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {picks.map((item) => {
            const waHref = buildWhatsAppOrderHref(
              item.kontak,
              `Halo ${item.umkmNama}, saya melihat ${item.nama} (${formatRupiah(item.harga)}) di Pasar Lokal Pintar. Apakah tersedia hari ini?`
            );

            return (
              <article
                key={item.id}
                className="surface-interactive overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <Link
                    href={`/etalase/${item.umkmSlug}`}
                    className="relative aspect-[4/3] bg-[var(--color-paper-2)] block overflow-hidden"
                  >
                    <Image
                      src={item.foto}
                      alt={`${item.nama} dari ${item.umkmNama}`}
                      fill
                      sizes="(min-width: 1024px) 24vw, (min-width: 640px) 48vw, 100vw"
                      className="object-cover"
                    />
                    <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--surface-elevated)] font-mono text-xs font-semibold text-[var(--color-ink)] num shadow-[var(--shadow-card)]">
                      {formatRupiah(item.harga)}
                    </span>
                  </Link>

                  <div className="p-4 space-y-1.5">
                    <p className="caption-4 text-[var(--color-accent)] truncate">
                      {item.kategoriNama}
                    </p>
                    <h3 className="title-3 text-[var(--color-ink)] line-clamp-2">
                      <Link href={`/etalase/${item.umkmSlug}`} className="no-underline hover:underline">
                        {item.nama}
                      </Link>
                    </h3>
                    <p className="caption-2 truncate text-[var(--color-ink-2)]">{item.umkmNama}</p>
                    <p className="inline-flex items-center gap-1 caption-4 text-[var(--color-muted)]">
                      <MapPin size={13} weight="regular" aria-hidden="true" />
                      <span>{item.lokasiNama}</span>
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 border-t border-[var(--color-rule)] flex items-center gap-2">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--primary btn--sm flex-1"
                  >
                    <WhatsappLogo size={15} weight="fill" aria-hidden="true" />
                    <span>Pesan WA</span>
                  </a>
                  <Link
                    href={`/etalase/${item.umkmSlug}`}
                    className="btn btn--secondary btn--sm"
                    aria-label={`Lihat etalase ${item.umkmNama}`}
                  >
                    <span>Gerai</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
