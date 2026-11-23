"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  CheckCircle,
  Clock,
  Coffee,
  Gift,
  MagnifyingGlass,
  MapPin,
  Sparkle,
  Storefront,
  Tag,
  X,
} from "@phosphor-icons/react";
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
    subtitle: "Kopi susu, teh melati, roti hangat, dan kue pasar",
    image: "/images/hero-umkm-kopi.jpg",
    match: (u) =>
      u.kategori?.slug === "minuman-kopi" ||
      /kue|roti|sourdough|kopi|teh/i.test(`${u.namaUsaha} ${u.deskripsi}`),
  },
  {
    id: "jamu-dapur",
    title: "Jamu & Olahan Dapur",
    subtitle: "Lumpia, sambal rumahan, bandeng, dan jamu segar",
    image: "/images/umkm-lumpia-semarang.jpg",
    match: (u) =>
      u.kategori?.slug === "kuliner" || /jamu|rempah|susu kedelai/i.test(u.namaUsaha),
  },
  {
    id: "wastra-batik",
    title: "Wastra & Batik Semarang",
    subtitle: "Batik tulis, tenun pewarna alam, lurik, dan kulit",
    image: "/images/umkm-batik-tenun.jpg",
    match: (u) => u.kategori?.slug === "fashion-wastra",
  },
  {
    id: "kriya-keramik",
    title: "Kriya & Keramik Tangan",
    subtitle: "Keramik glazur, ukir jati, rotan, dan lilin alami",
    image: "/images/umkm-keramik-indigo.jpg",
    match: (u) => u.kategori?.slug === "kriya-kerajinan",
  },
];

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
  const prefersReduced = useReducedMotion();
  const wibNow = useWibNow();
  const [query, setQuery] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState<string>("semua");
  const [activeNeed, setActiveNeed] = React.useState<NeedChip>("semua");
  const [activeCollection, setActiveCollection] = React.useState<string | null>(null);

  const categories = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const u of items) {
      if (u.kategori?.slug && u.kategori?.nama) {
        map.set(u.kategori.slug, u.kategori.nama);
      }
    }
    return [
      { slug: "semua", nama: `Semua (${items.length})` },
      ...Array.from(map.entries()).map(([slug, nama]) => ({ slug, nama })),
    ];
  }, [items]);

  const openNowCount = React.useMemo(() => {
    if (!wibNow) return items.length;
    return items.filter((u) => getStoreOpenStatus(u.jamBuka, wibNow).isOpen).length;
  }, [items, wibNow]);

  const filteredPool = React.useMemo(() => {
    const qLower = query.trim().toLowerCase();
    const collectionObj = activeCollection
      ? CURATED_COLLECTIONS.find((c) => c.id === activeCollection)
      : null;

    return items.filter((u) => {
      if (activeCategory !== "semua" && u.kategori?.slug !== activeCategory) return false;
      if (collectionObj && !collectionObj.match(u)) return false;
      if (!matchesNeedChip(u, activeNeed, wibNow)) return false;
      if (qLower) {
        const productNames = (u.produk || []).map((p) => p.nama).join(" ");
        const hay =
          `${u.namaUsaha} ${u.deskripsi} ${u.kategori?.nama || ""} ${u.lokasi?.nama || ""} ${productNames}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [items, query, activeCategory, activeCollection, activeNeed, wibNow]);

  const visibleItems = filteredPool.slice(0, 6);
  const hasFilter = Boolean(
    query.trim() || activeCategory !== "semua" || activeNeed !== "semua" || activeCollection
  );

  function resetFilters() {
    setQuery("");
    setActiveCategory("semua");
    setActiveNeed("semua");
    setActiveCollection(null);
  }

  if (!items || items.length === 0) return null;

  return (
    <section
      id="katalog-beranda"
      aria-labelledby="featured-storefronts-heading"
      className="py-16 lg:py-22 border-t border-[var(--color-rule)] bg-studio-mist"
    >
      <div className="container-page relative z-10 space-y-8">
        {/* Discovery-First Search Bar & Need Chips */}
        <div className="surface-elevated p-5 sm:p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="relative flex-1">
              <label htmlFor="beranda-cari-cepat" className="visually-hidden">
                Cari makanan, minuman, kerajinan, atau kecamatan di Semarang
              </label>
              <MagnifyingGlass
                size={19}
                weight="regular"
                aria-hidden="true"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-accent)] pointer-events-none"
              />
              <input
                id="beranda-cari-cepat"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari kopi susu, lumpia, jamu, batik, keramik, atau kecamatan..."
                className="input-field pl-11 pr-10 min-h-[48px]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Hapus kata pencarian"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                >
                  <X size={16} weight="regular" aria-hidden="true" />
                </button>
              )}
            </div>

            <Link
              href={query.trim() ? `/etalase?q=${encodeURIComponent(query.trim())}` : "/etalase"}
              className="btn btn--primary btn--md shrink-0"
            >
              <span>Buka Direktori ({items.length})</span>
              <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
            </Link>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter kebutuhan belanja cepat"
          >
            {(
              [
                { id: "semua", label: "Semua Kebutuhan", icon: Storefront },
                { id: "buka", label: `Buka Sekarang (${openNowCount})`, icon: Clock },
                { id: "hemat", label: "Di bawah Rp 25.000", icon: Tag },
                { id: "kado", label: "Cocok untuk Kado", icon: Gift },
                { id: "oleholeh", label: "Oleh-Oleh Semarang", icon: Sparkle },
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
                    "inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[var(--radius-pill)] border body-5 cursor-pointer transition-colors",
                    active
                      ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] font-semibold"
                      : "border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)] hover:border-[var(--color-rule-2)] hover:text-[var(--color-ink)]"
                  )}
                >
                  <Icon size={15} weight={active ? "fill" : "regular"} aria-hidden="true" />
                  <span>{chip.label}</span>
                </button>
              );
            })}

            {hasFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 min-h-[38px] px-3 caption-4 text-[var(--color-ink-2)] underline cursor-pointer"
              >
                Reset filter
              </button>
            )}
          </div>
        </div>

        {/* 4 Curated Thematic Collections */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="caption-4 text-[var(--color-ink-2)] font-semibold uppercase tracking-wide">
              Koleksi Kurasi Momen Semarang
            </p>
            {activeCollection && (
              <button
                type="button"
                onClick={() => setActiveCollection(null)}
                className="caption-4 text-[var(--color-accent)] hover:underline cursor-pointer"
              >
                Tampilkan semua koleksi
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CURATED_COLLECTIONS.map((col) => {
              const count = items.filter(col.match).length;
              const selected = activeCollection === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setActiveCollection((prev) => (prev === col.id ? null : col.id));
                    setActiveCategory("semua");
                  }}
                  className={cn(
                    "group text-left surface-interactive p-3 flex items-center gap-3.5 cursor-pointer transition-all",
                    selected && "border-[var(--color-accent)] ring-1 ring-[var(--color-accent)]"
                  )}
                >
                  <div className="relative h-16 w-16 shrink-0 rounded-lg overflow-hidden bg-[var(--color-paper-2)] border border-[var(--color-rule)]">
                    <Image
                      src={col.image}
                      alt={col.title}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <p className="body-4 text-[var(--color-ink)] truncate">{col.title}</p>
                    <p className="caption-4 line-clamp-1">{col.subtitle}</p>
                    <p className="caption-4 text-[var(--color-accent)] font-mono num">
                      {count} gerai
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section Heading & Category Pills */}
        <div className="space-y-4 pt-2">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-[56ch]">
              <p className="caption-4 text-[var(--color-accent)] font-semibold">
                Katalog siap dikunjungi hari ini
              </p>
              <h2 id="featured-storefronts-heading" className="heading-2 text-[var(--color-ink)]">
                Usaha lokal pilihan di sekitar Anda
              </h2>
            </div>
            <Link
              href="/etalase"
              className="btn btn--secondary btn--sm self-start md:self-auto shrink-0"
            >
              <span>Lihat semua {items.length} gerai</span>
              <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
            </Link>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Saring kategori gerai pilihan"
          >
            {categories.map((cat) => {
              const active = activeCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.slug);
                    setActiveCollection(null);
                  }}
                  className={cn(
                    "relative min-h-[38px] px-4 rounded-[var(--radius-pill)] border body-5 cursor-pointer transition-colors",
                    active
                      ? "border-[var(--color-accent)] text-[var(--color-accent-ink)]"
                      : "border-[var(--color-rule)] bg-[var(--surface-elevated)] text-[var(--color-ink-2)] hover:border-[var(--color-rule-2)] hover:text-[var(--color-ink)]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="featured-storefront-cat"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                      }
                      className="absolute inset-0 rounded-[var(--radius-pill)] bg-[var(--color-accent)]"
                    />
                  )}
                  <span className="relative z-10">{cat.nama}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Storefront Cards Grid */}
        {visibleItems.length === 0 ? (
          <div className="surface-card p-8 text-center space-y-3">
            <Coffee size={28} weight="regular" aria-hidden="true" className="mx-auto text-[var(--color-muted)]" />
            <p className="title-2 text-[var(--color-ink)]">Belum ada gerai yang cocok dengan saringan ini</p>
            <p className="body-6 text-[var(--color-ink-2)]">
              Coba hapus kata pencarian atau tampilkan semua kebutuhan belanja.
            </p>
            <button type="button" onClick={resetFilters} className="btn btn--secondary btn--sm">
              Tampilkan Semua Gerai
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleItems.map((umkm) => {
              const prices = (umkm.produk || []).map((p) => p.harga).filter((h) => h > 0);
              const minPrice = prices.length > 0 ? Math.min(...prices) : null;
              const productCount = umkm.produk?.length ?? umkm.produkCount ?? 0;
              const openStatus = wibNow ? getStoreOpenStatus(umkm.jamBuka, wibNow) : null;

              return (
                <motion.article
                  layout={!prefersReduced}
                  key={umkm.id}
                  transition={
                    prefersReduced
                      ? { duration: 0 }
                      : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
                  }
                  className="group surface-interactive overflow-hidden flex flex-col"
                >
                  <Link
                    href={`/etalase/${umkm.slug}`}
                    className="relative aspect-[4/3] bg-[var(--color-paper-2)] overflow-hidden block"
                  >
                    <Image
                      src={umkm.fotoSampul}
                      alt={`Etalase ${umkm.namaUsaha}`}
                      fill
                      sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw"
                      className="object-cover"
                    />
                    {openStatus && (
                      <span
                        className={cn(
                          "absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-pill)] border caption-4 font-semibold shadow-[var(--shadow-card)]",
                          openStatus.isOpen
                            ? "border-[var(--color-success)] bg-[var(--color-success-subtle)] text-[var(--color-success)]"
                            : "border-[var(--color-rule)] bg-[var(--surface-elevated)] text-[var(--color-ink-2)]"
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "h-2 w-2 rounded-full",
                            openStatus.isOpen ? "bg-[var(--color-success)]" : "bg-[var(--color-muted)]"
                          )}
                        />
                        <span>{openStatus.label}</span>
                      </span>
                    )}
                    {minPrice !== null && (
                      <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--surface-elevated)] font-mono text-xs font-semibold text-[var(--color-ink)] num shadow-[var(--shadow-card)]">
                        Mulai {formatRupiah(minPrice)}
                      </span>
                    )}
                  </Link>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-3.5">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] caption-4 text-[var(--color-accent)] truncate">
                          {umkm.kategori?.nama || "UMKM Lokal"}
                        </span>
                        <span className="inline-flex items-center gap-1 caption-4 text-[var(--color-success)] shrink-0">
                          <CheckCircle size={14} weight="fill" aria-hidden="true" />
                          <span>Terverifikasi</span>
                        </span>
                      </div>

                      <h3 className="title-1 text-[var(--color-ink)]">
                        <Link
                          href={`/etalase/${umkm.slug}`}
                          className="no-underline hover:underline"
                        >
                          {umkm.namaUsaha}
                        </Link>
                      </h3>

                      <p className="body-6 text-[var(--color-ink-2)] line-clamp-2">
                        {umkm.deskripsi}
                      </p>
                    </div>

                    <div className="pt-3.5 border-t border-[var(--color-rule)] space-y-2">
                      <div className="flex items-center justify-between gap-2 caption-4 text-[var(--color-ink-2)]">
                        <span className="inline-flex items-center gap-1.5 min-w-0">
                          <MapPin
                            size={14}
                            weight="regular"
                            aria-hidden="true"
                            className="text-[var(--color-accent)] shrink-0"
                          />
                          <span className="truncate">{umkm.lokasi?.nama || "Semarang"}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 shrink-0">
                          <Clock size={13} weight="regular" aria-hidden="true" />
                          <span>{openStatus ? openStatus.detail : umkm.jamBuka}</span>
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="caption-4 text-[var(--color-muted)] truncate">
                          Pemilik: {umkm.pengguna?.nama || "UMKM Semarang"}
                        </span>
                        <Link
                          href={`/etalase/${umkm.slug}`}
                          className="inline-flex items-center gap-1 min-h-[32px] body-4 text-[var(--color-accent)] no-underline hover:underline shrink-0"
                        >
                          <span>Lihat menu ({productCount})</span>
                          <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
