"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { MagnifyingGlass, MapPin, CheckCircle, Clock, ArrowUpRight } from "@phosphor-icons/react";
import { EmptyState } from "@/components/ui/StateViews";
import { Button } from "@/components/ui/Button";

export interface PublicUmkmCard {
  id: string;
  slug: string;
  namaUsaha: string;
  deskripsi: string;
  fotoSampul: string;
  jamBuka: string;
  kategoriNama: string;
  kategoriSlug: string;
  lokasiNama: string;
  lokasiId: string;
  jumlahProduk: number;
  hargaMulai: number | null;
}

interface FilterOption {
  id: string;
  nama: string;
  slug?: string;
}

export function EtalaseDirectoryClient({
  items,
  categories,
  locations,
}: {
  items: PublicUmkmCard[];
  categories: FilterOption[];
  locations: FilterOption[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialQ = searchParams.get("q") ?? "";
  const initialKat = searchParams.get("kategori") ?? "";
  const initialArea = searchParams.get("area") ?? "";

  const [query, setQuery] = React.useState(initialQ);
  const [kategori, setKategori] = React.useState(initialKat);
  const [area, setArea] = React.useState(initialArea);

  function syncUrl(nextQ: string, nextKat: string, nextArea: string) {
    const params = new URLSearchParams();
    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextKat) params.set("kategori", nextKat);
    if (nextArea) params.set("area", nextArea);
    const qs = params.toString();
    router.replace(qs ? `/etalase?${qs}` : "/etalase", { scroll: false });
  }

  React.useEffect(() => {
    const t = setTimeout(() => {
      syncUrl(query, kategori, area);
    }, 220);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, kategori, area]);

  const filtered = React.useMemo(() => {
    const qLower = query.trim().toLowerCase();
    return items.filter((u) => {
      if (kategori && u.kategoriSlug !== kategori) return false;
      if (area && u.lokasiId !== area) return false;
      if (qLower) {
        const hay = `${u.namaUsaha} ${u.deskripsi} ${u.kategoriNama} ${u.lokasiNama}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [items, query, kategori, area]);

  return (
    <div className="flex flex-col gap-8">
      {/* Sticky Filter & Search Bar (z-sticky below z-sticky-nav) */}
      <div className="sticky top-[76px] z-[var(--z-sticky)] rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 sm:p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5 flex flex-col gap-1">
            <label htmlFor="cari-etalase" className="body-5 text-[var(--color-ink)]">
              Cari produk atau nama UMKM
            </label>
            <div className="relative">
              <MagnifyingGlass
                size={18}
                weight="regular"
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
              />
              <input
                id="cari-etalase"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Misal: kopi, sambal, tenun, rotan"
                className="input-field pl-10"
              />
            </div>
          </div>

          <div className="md:col-span-3 flex flex-col gap-1">
            <label htmlFor="filter-kategori" className="body-5 text-[var(--color-ink)]">
              Kategori usaha
            </label>
            <select
              id="filter-kategori"
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              className="input-field"
            >
              <option value="">Semua kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug ?? cat.id}>
                  {cat.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex flex-col gap-1">
            <label htmlFor="filter-area" className="body-5 text-[var(--color-ink)]">
              Wilayah kecamatan
            </label>
            <select
              id="filter-area"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="input-field"
            >
              <option value="">Semua wilayah</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-1">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setKategori("");
                setArea("");
              }}
              className="btn btn--secondary w-full"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <p className="body-5 text-[var(--color-ink-2)]" aria-live="polite">
          Menampilkan <strong className="num text-[var(--color-ink)]">{filtered.length}</strong>{" "}
          etalase UMKM terverifikasi
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Belum ada etalase yang cocok dengan filter"
          description="Coba ubah kata kunci pencarian atau pilih semua kategori serta wilayah."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setQuery("");
                setKategori("");
                setArea("");
              }}
            >
              Tampilkan Semua Etalase
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((umkm) => (
            <motion.article
              layout
              key={umkm.id}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="group rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper)] flex flex-col hover:border-[var(--color-ink-2)] transition-colors duration-[var(--dur-short)] ease-[var(--ease-out)]"
            >
              <Link href={`/etalase/${umkm.slug}`} className="block relative aspect-[4/3] bg-[var(--color-paper-2)] overflow-hidden">
                <Image
                  src={umkm.fotoSampul}
                  alt={`Etalase ${umkm.namaUsaha}`}
                  fill
                  sizes="(min-width: 1024px) 32vw, (min-width: 768px) 48vw, 100vw"
                  className="object-cover"
                />
              </Link>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="caption-4 px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-paper-2)] text-[var(--color-ink-2)]">
                      {umkm.kategoriNama}
                    </span>
                    <span className="inline-flex items-center gap-1 caption-4 text-[var(--color-accent)]">
                      <CheckCircle size={14} weight="regular" aria-hidden="true" />
                      <span>Terverifikasi</span>
                    </span>
                  </div>

                  <h2 className="title-1 text-[var(--color-ink)]">
                    <Link
                      href={`/etalase/${umkm.slug}`}
                      className="no-underline hover:underline"
                    >
                      {umkm.namaUsaha}
                    </Link>
                  </h2>

                  <p className="body-6 text-[var(--color-ink-2)] line-clamp-2">{umkm.deskripsi}</p>
                </div>

                <div className="pt-4 border-t border-[var(--color-rule)] flex flex-col gap-2">
                  <div className="flex items-center gap-1.5 caption-2">
                    <MapPin size={15} weight="regular" aria-hidden="true" className="shrink-0" />
                    <span className="truncate">{umkm.lokasiNama}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 caption-4">
                      <Clock size={14} weight="regular" aria-hidden="true" />
                      <span>{umkm.jamBuka}</span>
                    </span>
                    <Link
                      href={`/etalase/${umkm.slug}`}
                      className="inline-flex items-center gap-1 min-h-[36px] hit-target body-4 text-[var(--color-accent)] no-underline hover:underline"
                    >
                      <span>Buka Katalog ({umkm.jumlahProduk})</span>
                      <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}

