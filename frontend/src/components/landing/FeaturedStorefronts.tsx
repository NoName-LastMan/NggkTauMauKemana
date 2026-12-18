"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle,
  Clock,
  Coffee,
  Gift,
  MapPin,
  ShoppingBag,
  Storefront,
  Tag,
} from "@phosphor-icons/react";
import { EditorialReveal } from "@/components/ui/MotionPrimitives";
import { formatRupiah } from "@/lib/validators";
import { getStoreOpenStatus } from "@/lib/open-hours";
import { useWibNow } from "@/lib/use-wib-clock";
import { cn } from "@/lib/cn";
import type { ApiUmkm } from "@/lib/api-client";

type NeedChip = "semua" | "buka" | "hemat" | "kado" | "oleholeh";

interface CuratedCollection {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  match: (u: ApiUmkm) => boolean;
}

const CURATED_COLLECTIONS: CuratedCollection[] = [
  {
    id: "sarapan-kopi",
    title: "Sarapan & Kopi Pagi",
    subtitle: "Kopi susu, teh melati, roti hangat, kue pasar",
    image: "/images/hero-umkm-kopi.jpg",
    match: (u) =>
      u.kategori?.slug === "minuman-kopi" ||
      /kue|roti|sourdough|kopi|teh/i.test(`${u.namaUsaha} ${u.deskripsi}`),
  },
  {
    id: "jamu-dapur",
    title: "Jamu & Olahan Dapur",
    subtitle: "Lumpia, sambal rumahan, bandeng, jamu segar",
    image: "/images/umkm-lumpia-semarang.jpg",
    match: (u) =>
      u.kategori?.slug === "kuliner" || /jamu|rempah|susu kedelai/i.test(u.namaUsaha),
  },
  {
    id: "wastra-batik",
    title: "Wastra & Batik",
    subtitle: "Batik tulis, tenun warna alam, lurik, kulit",
    image: "/images/umkm-batik-tenun.jpg",
    match: (u) => u.kategori?.slug === "fashion-wastra",
  },
  {
    id: "kriya-keramik",
    title: "Kriya & Keramik",
    subtitle: "Keramik glazur, ukir jati, rotan, lilin alami",
    image: "/images/umkm-keramik-indigo.jpg",
    match: (u) => u.kategori?.slug === "kriya-kerajinan",
  },
];

const COLLECTION_TONE_CLASSES = [
  "bg-[var(--sky-1)] text-[var(--sky-7)] border-[var(--sky-4)]",
  "bg-[var(--sky-2)] text-[var(--sky-7)] border-[var(--sky-4)]",
  "bg-[var(--sky-3)] text-[var(--sky-elevated)] border-[var(--sky-5)]",
  "bg-[var(--sky-5)] text-[var(--sky-1)] border-[var(--sky-2)]",
] as const;

function matchesNeedChip(u: ApiUmkm, chip: NeedChip, now: Date | null): boolean {
  if (chip === "semua") return true;
  if (chip === "buka") {
    return now ? getStoreOpenStatus(u.jamBuka, now).isOpen : true;
  }
  if (chip === "hemat") {
    return (u.produk || []).some((p) => p.tersedia && p.harga > 0 && p.harga <= 25000);
  }
  if (chip === "kado") {
    return (
      u.kategori?.slug === "kriya-kerajinan" ||
      u.kategori?.slug === "fashion-wastra" ||
      /hampers|kado|suvenir|lilin|cokelat/i.test(`${u.namaUsaha} ${u.deskripsi}`)
    );
  }
  if (chip === "oleholeh") {
    return /lumpia|bandeng|sambal|kue|cokelat|mete|jamu|batik/i.test(
      `${u.namaUsaha} ${u.deskripsi}`
    );
  }
  return true;
}

export function FeaturedStorefronts({ items }: { items: ApiUmkm[] }) {
  const prefersReduced = Boolean(useReducedMotion());
  const wibNow = useWibNow();
  const [activeNeed, setActiveNeed] = React.useState<NeedChip>("semua");
  const [activeCollection, setActiveCollection] = React.useState<string | null>(null);

  const openNowCount = React.useMemo(() => {
    if (!wibNow) return items.length;
    return items.filter((u) => getStoreOpenStatus(u.jamBuka, wibNow).isOpen).length;
  }, [items, wibNow]);

  const filteredPool = React.useMemo(() => {
    const collectionObj = activeCollection
      ? CURATED_COLLECTIONS.find((c) => c.id === activeCollection)
      : null;

    return items.filter((u) => {
      if (collectionObj && !collectionObj.match(u)) return false;
      if (!matchesNeedChip(u, activeNeed, wibNow)) return false;
      return true;
    });
  }, [items, activeCollection, activeNeed, wibNow]);

  const visibleItems = filteredPool.slice(0, 6);
  const hasFilter = Boolean(activeNeed !== "semua" || activeCollection);

  function resetFilters() {
    setActiveNeed("semua");
    setActiveCollection(null);
  }

  if (!items || items.length === 0) return null;

  return (
    <section
      id="katalog-beranda"
      aria-labelledby="featured-storefronts-heading"
      className="catalog-sky-scope py-16 lg:py-22 bg-[var(--sky-7)] border-b border-[var(--sky-rule)]"
    >
      <div className="container-page space-y-8">
        {/* Heading + Full Directory CTA */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-[58ch]">
            <div className="catalog-strata-bar max-w-[160px]" aria-hidden="true" />
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] catalog-badge-deep caption-4 font-semibold">
                Direktori Gerai Lokal
              </span>
              <span className="caption-4 text-[var(--sky-3)] font-semibold">
                Eksplorasi katalog dan koleksi kurasi Semarang
              </span>
            </div>
            <h2 id="featured-storefronts-heading" className="heading-2 text-[var(--sky-1)]">
              Usaha lokal pilihan di sekitar Anda
            </h2>
          </div>
          <Link
            href="/etalase"
            className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-[9px] catalog-btn-sky body-5 font-semibold self-start md:self-auto shrink-0 no-underline"
          >
            <span>Buka semua {items.length} gerai</span>
            <ArrowRight size={16} weight="bold" className="m-arrow" aria-hidden="true" />
          </Link>
        </div>

        {/* 4 Thematic Collections with 7-Shade Sky Stepped Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CURATED_COLLECTIONS.map((col, idx) => {
            const count = items.filter(col.match).length;
            const selected = activeCollection === col.id;
            const toneClass = COLLECTION_TONE_CLASSES[idx % COLLECTION_TONE_CLASSES.length];
            return (
              <motion.button
                key={col.id}
                type="button"
                whileTap={prefersReduced ? undefined : { scale: 0.985 }}
                aria-pressed={selected}
                onClick={() => {
                  setActiveCollection((prev) => (prev === col.id ? null : col.id));
                }}
                className={cn(
                  "group relative text-left p-3.5 rounded-[12px] border-[1.5px] flex items-center gap-3.5 cursor-pointer transition-colors",
                  selected
                    ? "bg-[var(--sky-2)] text-[var(--sky-elevated)] border-[var(--sky-1)] shadow-[3px_3px_0_var(--sky-1)]"
                    : "catalog-card"
                )}
              >
                <div className="card-media-frame h-14 w-14 shrink-0 rounded-[8px]">
                  <Image
                    src={col.image}
                    alt={col.title}
                    fill
                    sizes="56px"
                    className="object-cover card-media-img"
                  />
                </div>
                <div className="min-w-0 space-y-1 flex-1">
                  <p className={cn("body-4 font-semibold truncate", selected ? "text-[var(--sky-elevated)]" : "text-[var(--sky-1)]")}>
                    {col.title}
                  </p>
                  <p className={cn("caption-4 line-clamp-1", selected ? "text-[var(--sky-6)]" : "text-[var(--sky-2)]")}>
                    {col.subtitle}
                  </p>
                  <span
                    className={cn(
                      "inline-flex items-center px-2 py-0.5 rounded-[6px] border caption-5 font-mono num font-semibold",
                      selected
                        ? "bg-[var(--sky-5)] text-[var(--sky-1)] border-[var(--sky-7)]"
                        : toneClass
                    )}
                  >
                    {count} gerai
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Compact Need-Based Storefront Filter Bar */}
        <div className="catalog-filter-dock p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter kebutuhan belanja cepat"
          >
            {(
              [
                { id: "semua", label: "Semua", icon: Storefront },
                { id: "buka", label: `Buka (${openNowCount})`, icon: Clock },
                { id: "hemat", label: "≤ Rp 25rb", icon: Tag },
                { id: "kado", label: "Kado", icon: Gift },
                { id: "oleholeh", label: "Oleh-oleh", icon: ShoppingBag },
              ] as const
            ).map((chip) => {
              const active = activeNeed === chip.id;
              const Icon = chip.icon;
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveNeed(chip.id)}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[8px] border caption-1 cursor-pointer transition-colors",
                    active
                      ? "border-[var(--sky-1)] bg-[var(--sky-1)] text-[var(--sky-7)] font-semibold"
                      : "border-[var(--sky-rule-2)] bg-[var(--sky-7)] text-[var(--sky-2)] hover:bg-[var(--sky-6)] hover:text-[var(--sky-1)]"
                  )}
                >
                  <Icon size={14} weight={active ? "fill" : "regular"} aria-hidden="true" />
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>

          {hasFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="caption-4 text-[var(--sky-3)] font-semibold hover:text-[var(--sky-1)] cursor-pointer transition-colors"
            >
              Atur ulang filter
            </button>
          )}
        </div>

        {/* Storefront Cards Grid in 7-Shade Sky System */}
        {visibleItems.length === 0 ? (
          <div className="catalog-card p-10 text-center space-y-3">
            <Coffee size={28} weight="regular" aria-hidden="true" className="mx-auto text-[var(--sky-3)]" />
            <p className="title-2 text-[var(--sky-1)]">Belum ada gerai yang cocok dengan saringan ini</p>
            <p className="body-6 text-[var(--sky-2)]">
              Coba pilih koleksi tematik lain atau tampilkan kembali seluruh gerai pilihan.
            </p>
            <button type="button" onClick={resetFilters} className="inline-flex items-center px-4 min-h-[38px] rounded-[var(--radius-pill)] catalog-btn-ghost caption-4 font-semibold cursor-pointer">
              Tampilkan Semua Gerai
            </button>
          </div>
        ) : (
          <EditorialReveal className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleItems.map((umkm) => {
              const prices = (umkm.produk || []).map((p) => p.harga).filter((h) => h > 0);
              const minPrice = prices.length > 0 ? Math.min(...prices) : null;
              const productCount = umkm.produk?.length ?? umkm.produkCount ?? 0;
              const openStatus = wibNow ? getStoreOpenStatus(umkm.jamBuka, wibNow) : null;

              return (
                <motion.article
                  layout={prefersReduced ? false : "position"}
                  key={umkm.id}
                  transition={
                    prefersReduced
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 380, damping: 34 }
                  }
                  className="group catalog-card overflow-hidden flex flex-col"
                >
                  <Link
                    href={`/etalase/${umkm.slug}`}
                    className="card-media-frame aspect-[4/3] block relative"
                  >
                    <Image
                      src={umkm.fotoSampul}
                      alt={`Etalase ${umkm.namaUsaha}`}
                      fill
                      sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw"
                      className="object-cover card-media-img"
                    />
                    {openStatus && (
                      <span
                        className={cn(
                          "absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] border caption-4 font-semibold",
                          openStatus.isOpen
                            ? "bg-[var(--sky-5)] border-[var(--sky-1)] text-[var(--sky-1)]"
                            : "bg-[var(--sky-elevated)] border-[var(--sky-2)] text-[var(--sky-2)]"
                        )}
                      >
                        <Clock size={12} weight={openStatus.isOpen ? "fill" : "regular"} aria-hidden="true" />
                        <span>{openStatus.label}</span>
                      </span>
                    )}
                  </Link>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 caption-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] catalog-badge-mist font-semibold truncate">
                          {umkm.kategori?.nama || "UMKM Lokal"}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[var(--sky-3)] shrink-0 font-medium">
                          <MapPin size={13} weight="fill" aria-hidden="true" />
                          <span>{umkm.lokasi?.nama || "Semarang"}</span>
                        </span>
                      </div>

                      <h3 className="title-1 text-[var(--sky-1)]">
                        <Link href={`/etalase/${umkm.slug}`} className="no-underline inline-flex items-center gap-1.5">
                          <span className="link-draw">{umkm.namaUsaha}</span>
                          <CheckCircle
                            size={16}
                            weight="fill"
                            aria-hidden="true"
                            className="text-[var(--sky-4)] shrink-0"
                          />
                        </Link>
                      </h3>

                      <p className="body-6 text-[var(--sky-2)] line-clamp-2">
                        {umkm.deskripsi}
                      </p>
                    </div>

                    <div className="pt-3.5 border-t border-[var(--sky-rule)] flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        {minPrice !== null ? (
                          <div className="flex flex-col">
                            <span className="caption-5 text-[var(--sky-3)]">Mulai dari</span>
                            <span className="body-4 font-mono num font-semibold text-[var(--sky-1)]">
                              {formatRupiah(minPrice)}
                            </span>
                          </div>
                        ) : (
                          <p className="caption-4 text-[var(--sky-3)]">
                            {openStatus ? openStatus.detail : umkm.jamBuka}
                          </p>
                        )}
                      </div>

                      <Link
                        href={`/etalase/${umkm.slug}`}
                        className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-[8px] catalog-btn-sky caption-4 font-semibold no-underline shrink-0"
                      >
                        <span>{productCount} menu</span>
                        <ArrowUpRight size={14} weight="bold" className="m-arrow" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </EditorialReveal>
        )}
      </div>
    </section>
  );
}
