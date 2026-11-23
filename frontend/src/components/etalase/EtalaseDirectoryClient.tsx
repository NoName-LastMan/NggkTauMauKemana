"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  MagnifyingGlass,
  MapPin,
  CheckCircle,
  Clock,
  ArrowUpRight,
  BookmarkSimple,
  MapTrifold,
} from "@phosphor-icons/react";
import { EmptyState } from "@/components/ui/StateViews";
import { Button } from "@/components/ui/Button";
import { LocalClusterMap } from "@/components/ui/LocalClusterMap";
import { getStoreOpenStatus } from "@/lib/open-hours";
import { useWibNow } from "@/lib/use-wib-clock";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";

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

const BOOKMARK_STORAGE_KEY = "plp:bookmarked-umkm";
const BOOKMARK_EVENT = "plp:bookmarks-changed";
const EMPTY_IDS: string[] = [];
let cachedBookmarkRaw: string | null = null;
let cachedBookmarkArr: string[] = EMPTY_IDS;

function subscribeBookmarks(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(BOOKMARK_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(BOOKMARK_EVENT, callback);
  };
}

function getBookmarksSnapshot(): string[] {
  try {
    const raw = window.localStorage.getItem(BOOKMARK_STORAGE_KEY);
    if (raw === cachedBookmarkRaw) return cachedBookmarkArr;
    cachedBookmarkRaw = raw;
    if (!raw) {
      cachedBookmarkArr = EMPTY_IDS;
      return cachedBookmarkArr;
    }
    const parsed = JSON.parse(raw);
    cachedBookmarkArr = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : EMPTY_IDS;
    return cachedBookmarkArr;
  } catch {
    return EMPTY_IDS;
  }
}

function getServerBookmarksSnapshot(): string[] {
  return EMPTY_IDS;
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
  const prefersReduced = useReducedMotion();

  const initialQ = searchParams.get("q") ?? "";
  const initialKat = searchParams.get("kategori") ?? "";
  const initialArea = searchParams.get("area") ?? "";

  const [query, setQuery] = React.useState(initialQ);
  const [kategori, setKategori] = React.useState(initialKat);
  const [area, setArea] = React.useState(initialArea);
  const [onlyOpenNow, setOnlyOpenNow] = React.useState(false);
  const [onlySaved, setOnlySaved] = React.useState(false);
  const [showMap, setShowMap] = React.useState(false);
  const wibNow = useWibNow();
  const savedIds = React.useSyncExternalStore(
    subscribeBookmarks,
    getBookmarksSnapshot,
    getServerBookmarksSnapshot
  );

  function toggleBookmark(id: string) {
    const next = savedIds.includes(id) ? savedIds.filter((x) => x !== id) : [...savedIds, id];
    try {
      window.localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(BOOKMARK_EVENT));
    } catch {
      // ignore storage errors
    }
  }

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
      if (onlySaved && !savedIds.includes(u.id)) return false;
      if (onlyOpenNow && wibNow && !getStoreOpenStatus(u.jamBuka, wibNow).isOpen) return false;
      if (kategori && u.kategoriSlug !== kategori) return false;
      if (area && u.lokasiId !== area) return false;
      if (qLower) {
        const hay = `${u.namaUsaha} ${u.deskripsi} ${u.kategoriNama} ${u.lokasiNama}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [items, query, kategori, area, onlySaved, onlyOpenNow, wibNow, savedIds]);

  const categoryTabs = [{ id: "all", nama: "Semua Kategori", slug: "" }, ...categories];

  const clusterNodes = React.useMemo(
    () =>
      locations.map((loc) => ({
        id: loc.id,
        nama: loc.nama,
        umkmCount: items.filter((u) => u.lokasiId === loc.id).length,
      })),
    [locations, items]
  );

  return (
    <div className="flex flex-col gap-7">
      {/* Animated Category Pills + Map & Saved Shortlist Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter kategori cepat">
          {categoryTabs.map((cat) => {
            const val = cat.slug ?? "";
            const active = kategori === val;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setKategori(val)}
                className={cn(
                  "relative min-h-[38px] px-3.5 rounded-[var(--radius-pill)] border body-5 cursor-pointer transition-colors",
                  active
                    ? "border-[var(--color-accent)] text-[var(--color-accent-ink)]"
                    : "border-[var(--color-rule)] bg-[var(--surface-elevated)] text-[var(--color-ink-2)] hover:border-[var(--color-rule-2)] hover:text-[var(--color-ink)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="etalase-cat-pill"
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

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={onlyOpenNow}
            onClick={() => setOnlyOpenNow((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[var(--radius-pill)] border body-5 cursor-pointer transition-colors",
              onlyOpenNow
                ? "border-[var(--color-success)] bg-[var(--color-success-subtle)] text-[var(--color-success)] font-semibold"
                : "border-[var(--color-rule)] bg-[var(--surface-elevated)] text-[var(--color-ink-2)] hover:border-[var(--color-rule-2)]"
            )}
          >
            <Clock size={16} weight={onlyOpenNow ? "fill" : "regular"} aria-hidden="true" />
            <span>Buka Sekarang</span>
          </button>

          <button
            type="button"
            aria-pressed={showMap}
            onClick={() => setShowMap((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[var(--radius-pill)] border body-5 cursor-pointer transition-colors",
              showMap
                ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)]"
                : "border-[var(--color-rule)] bg-[var(--surface-elevated)] text-[var(--color-ink-2)] hover:border-[var(--color-rule-2)]"
            )}
          >
            <MapTrifold size={16} weight="regular" aria-hidden="true" />
            <span>{showMap ? "Sembunyikan Peta" : "Peta Klaster"}</span>
          </button>

          <button
            type="button"
            aria-pressed={onlySaved}
            onClick={() => setOnlySaved((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[var(--radius-pill)] border body-5 cursor-pointer transition-colors",
              onlySaved
                ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-paper)]"
                : "border-[var(--color-rule)] bg-[var(--surface-elevated)] text-[var(--color-ink-2)] hover:border-[var(--color-rule-2)]"
            )}
          >
            <BookmarkSimple size={16} weight={onlySaved ? "fill" : "regular"} aria-hidden="true" />
            <span>Tersimpan ({savedIds.length})</span>
          </button>
        </div>
      </div>

      {showMap && (
        <LocalClusterMap
          clusters={clusterNodes}
          selectedId={area}
          onSelect={(nextAreaId) => setArea(nextAreaId)}
        />
      )}

      {/* Sticky Search & Area Bar */}
      <div className="sticky top-[78px] z-[var(--z-sticky)] surface-elevated p-4 sm:p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-6 flex flex-col gap-1">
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
                placeholder="Misal: kopi, sambal, tenun, rotan..."
                className="input-field pl-10"
              />
            </div>
          </div>

          <div className="md:col-span-4 flex flex-col gap-1">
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

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setKategori("");
                setArea("");
                setOnlyOpenNow(false);
                setOnlySaved(false);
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
          {onlySaved ? " dari daftar tersimpan Anda" : ""}
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={
            onlySaved
              ? "Belum ada gerai UMKM yang Anda simpan"
              : "Belum ada etalase yang cocok dengan filter"
          }
          description={
            onlySaved
              ? "Klik ikon simpan pada kartu gerai untuk mengumpulkan UMKM lokal favorit Anda."
              : "Coba ubah kata kunci pencarian atau pilih semua kategori serta wilayah."
          }
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setQuery("");
                setKategori("");
                setArea("");
                setOnlyOpenNow(false);
                setOnlySaved(false);
              }}
            >
              Tampilkan Semua Etalase
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((umkm) => {
            const isSaved = savedIds.includes(umkm.id);
            const openStatus = wibNow ? getStoreOpenStatus(umkm.jamBuka, wibNow) : null;
            return (
              <motion.article
                layout={!prefersReduced}
                key={umkm.id}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
                }
                className="group surface-interactive overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-[var(--color-paper-2)] overflow-hidden">
                  <Link href={`/etalase/${umkm.slug}`} className="block w-full h-full">
                    <Image
                      src={umkm.fotoSampul}
                      alt={`Etalase ${umkm.namaUsaha}`}
                      fill
                      sizes="(min-width: 1024px) 32vw, (min-width: 768px) 48vw, 100vw"
                      className="object-cover"
                    />
                  </Link>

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

                  <button
                    type="button"
                    onClick={() => toggleBookmark(umkm.id)}
                    aria-pressed={isSaved}
                    aria-label={isSaved ? `Hapus ${umkm.namaUsaha} dari simpanan` : `Simpan ${umkm.namaUsaha}`}
                    className={cn(
                      "absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer transition-colors shadow-[var(--shadow-card)]",
                      isSaved
                        ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                        : "border-[var(--color-rule)] bg-[var(--surface-elevated)] text-[var(--color-ink)] hover:border-[var(--color-accent)]"
                    )}
                  >
                    <BookmarkSimple size={17} weight={isSaved ? "fill" : "regular"} aria-hidden="true" />
                  </button>

                  {umkm.hargaMulai !== null && (
                    <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--surface-elevated)] font-mono text-xs font-semibold text-[var(--color-ink)] num shadow-[var(--shadow-card)]">
                      Mulai {formatRupiah(umkm.hargaMulai)}
                    </span>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="caption-4 px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)]">
                        {umkm.kategoriNama}
                      </span>
                      <span className="inline-flex items-center gap-1 caption-4 text-[var(--color-success)]">
                        <CheckCircle size={14} weight="fill" aria-hidden="true" />
                        <span>Terverifikasi</span>
                      </span>
                    </div>

                    <h2 className="title-1 text-[var(--color-ink)]">
                      <Link href={`/etalase/${umkm.slug}`} className="no-underline hover:underline">
                        {umkm.namaUsaha}
                      </Link>
                    </h2>

                    <p className="body-6 text-[var(--color-ink-2)] line-clamp-2">{umkm.deskripsi}</p>
                  </div>

                  <div className="pt-4 border-t border-[var(--color-rule)] flex flex-col gap-2">
                    <div className="flex items-center gap-1.5 caption-2">
                      <MapPin size={15} weight="regular" aria-hidden="true" className="shrink-0 text-[var(--color-accent)]" />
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
                        <span>Lihat menu ({umkm.jumlahProduk})</span>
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
  );
}
