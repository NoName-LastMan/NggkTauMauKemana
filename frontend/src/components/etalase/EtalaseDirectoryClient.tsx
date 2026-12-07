"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  MagnifyingGlass,
  MapPin,
  CheckCircle,
  Clock,
  ArrowUpRight,
  BookmarkSimple,
  MapTrifold,
  SquaresFour,
  Rows,
  ArrowsDownUp,
  Storefront,
  ArrowCounterClockwise,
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
  jumlahKunjungan?: number;
  hargaMulai: number | null;
}

type SortOption = "populer" | "termurah" | "menu";
type ViewMode = "grid" | "list";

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
  const rawArea = searchParams.get("area") ?? "";
  const rawKec = searchParams.get("kec") ?? "";
  const initialSaved = searchParams.get("tersimpan") === "1";

  const resolvedInitialArea = React.useMemo(() => {
    if (rawArea) return rawArea;
    if (!rawKec) return "";
    return (
      locations.find((l) => l.nama.toLowerCase().includes(rawKec.toLowerCase()))?.id ?? ""
    );
  }, [rawArea, rawKec, locations]);

  const [query, setQuery] = React.useState(initialQ);
  const [kategori, setKategori] = React.useState(initialKat);
  const [area, setArea] = React.useState(resolvedInitialArea);
  const [onlyOpenNow, setOnlyOpenNow] = React.useState(false);
  const [onlySaved, setOnlySaved] = React.useState(initialSaved);
  const [showMap, setShowMap] = React.useState(false);
  const [sortBy, setSortBy] = React.useState<SortOption>("populer");
  const [viewMode, setViewMode] = React.useState<ViewMode>("grid");

  // Sync external navigations (e.g. PublicNavbar search or MobileBottomNav Disimpan) when already on /etalase
  const externalUrlSig = `${initialQ}|${initialKat}|${resolvedInitialArea}|${rawKec}|${initialSaved}`;
  const [prevUrlSig, setPrevUrlSig] = React.useState(externalUrlSig);
  if (prevUrlSig !== externalUrlSig) {
    setPrevUrlSig(externalUrlSig);
    setQuery(initialQ);
    setKategori(initialKat);
    setArea(resolvedInitialArea);
    setOnlySaved(initialSaved);
  }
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

  function syncUrl(nextQ: string, nextKat: string, nextArea: string, nextSaved: boolean) {
    const params = new URLSearchParams();
    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextKat) params.set("kategori", nextKat);
    if (nextArea) params.set("area", nextArea);
    if (nextSaved) params.set("tersimpan", "1");
    const qs = params.toString();
    router.replace(qs ? `/etalase?${qs}` : "/etalase", { scroll: false });
  }

  React.useEffect(() => {
    const t = setTimeout(() => {
      syncUrl(query, kategori, area, onlySaved);
    }, 220);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, kategori, area, onlySaved]);

  const filtered = React.useMemo(() => {
    const qLower = query.trim().toLowerCase();
    const list = items.filter((u) => {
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

    return [...list].sort((a, b) => {
      if (sortBy === "termurah") {
        const pa = a.hargaMulai ?? Number.MAX_SAFE_INTEGER;
        const pb = b.hargaMulai ?? Number.MAX_SAFE_INTEGER;
        return pa - pb;
      }
      if (sortBy === "menu") {
        return b.jumlahProduk - a.jumlahProduk;
      }
      return (b.jumlahKunjungan ?? 0) - (a.jumlahKunjungan ?? 0);
    });
  }, [items, query, kategori, area, onlySaved, onlyOpenNow, wibNow, savedIds, sortBy]);

  const categoryTabs = [{ id: "all", nama: "Semua Kategori", slug: "" }, ...categories];

  const hasActiveFilter = Boolean(query || kategori || area || onlyOpenNow || onlySaved);

  function resetAllFilters() {
    setQuery("");
    setKategori("");
    setArea("");
    setOnlyOpenNow(false);
    setOnlySaved(false);
    setSortBy("populer");
  }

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
    <div className="flex flex-col gap-6">
      {/* Unified Sky-Cerulean Filter & Control Dock */}
      <div className="catalog-filter-dock p-4 sm:p-5 space-y-4">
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
                      ? "border-[var(--sky-3)] text-[var(--sky-elevated)] font-semibold"
                      : "border-[var(--sky-rule-2)] bg-[var(--sky-7)] text-[var(--sky-2)] hover:bg-[var(--sky-6)] hover:text-[var(--sky-1)]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="etalase-cat-pill"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 32 }
                      }
                      className="absolute inset-0 rounded-[var(--radius-pill)] bg-[var(--sky-3)]"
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
                  ? "catalog-badge-crisp font-semibold"
                  : "border-[var(--sky-rule-2)] bg-[var(--sky-7)] text-[var(--sky-2)] hover:bg-[var(--sky-6)]"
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
                  ? "catalog-badge-mist font-semibold"
                  : "border-[var(--sky-rule-2)] bg-[var(--sky-7)] text-[var(--sky-2)] hover:bg-[var(--sky-6)]"
              )}
            >
              <MapTrifold size={16} weight={showMap ? "fill" : "regular"} aria-hidden="true" />
              <span>{showMap ? "Sembunyikan Peta" : "Peta Klaster"}</span>
            </button>

            <button
              type="button"
              aria-pressed={onlySaved}
              onClick={() => setOnlySaved((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[var(--radius-pill)] border body-5 cursor-pointer transition-colors",
                onlySaved
                  ? "border-[var(--sky-4)] bg-[var(--sky-1)] text-[var(--sky-7)] font-semibold"
                  : "border-[var(--sky-rule-2)] bg-[var(--sky-7)] text-[var(--sky-2)] hover:bg-[var(--sky-6)]"
              )}
            >
              <BookmarkSimple size={16} weight={onlySaved ? "fill" : "regular"} aria-hidden="true" />
              <span>Tersimpan ({savedIds.length})</span>
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-[var(--sky-rule)] grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5 flex flex-col gap-1">
            <label htmlFor="cari-etalase" className="body-5 text-[var(--sky-1)]">
              Cari produk atau nama UMKM
            </label>
            <div className="relative">
              <MagnifyingGlass
                size={18}
                weight="regular"
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--sky-3)] pointer-events-none"
              />
              <input
                id="cari-etalase"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Misal: kopi, sambal, tenun, rotan..."
                className="input-field pl-10 bg-[var(--sky-elevated)] border-[var(--sky-rule-2)]"
              />
            </div>
          </div>

          <div className="md:col-span-3 flex flex-col gap-1">
            <label htmlFor="filter-area" className="body-5 text-[var(--sky-1)]">
              Wilayah kecamatan
            </label>
            <select
              id="filter-area"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="input-field bg-[var(--sky-elevated)] border-[var(--sky-rule-2)]"
            >
              <option value="">Semua wilayah</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 flex flex-col gap-1">
            <label htmlFor="urut-etalase" className="body-5 text-[var(--sky-1)] inline-flex items-center gap-1">
              <ArrowsDownUp size={14} weight="regular" aria-hidden="true" />
              <span>Urutkan</span>
            </label>
            <select
              id="urut-etalase"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="input-field bg-[var(--sky-elevated)] border-[var(--sky-rule-2)]"
            >
              <option value="populer">Terpopuler</option>
              <option value="termurah">Harga Termurah</option>
              <option value="menu">Menu Terbanyak</option>
            </select>
          </div>

          <div className="md:col-span-2 flex items-center gap-2">
            <div
              className="flex-1 inline-flex p-1 rounded-[var(--radius-input)] bg-[var(--sky-7)] border border-[var(--sky-rule-2)]"
              role="group"
              aria-label="Tampilan kartu katalog"
            >
              <button
                type="button"
                aria-pressed={viewMode === "grid"}
                aria-label="Tampilan grid"
                onClick={() => setViewMode("grid")}
                className={cn(
                  "relative flex-1 inline-flex items-center justify-center min-h-[34px] rounded-[7px] cursor-pointer transition-colors",
                  viewMode === "grid" ? "text-[var(--sky-elevated)]" : "text-[var(--sky-2)] hover:text-[var(--sky-1)]"
                )}
              >
                {viewMode === "grid" && (
                  <motion.span
                    layoutId="etalase-view-pill"
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 450, damping: 34 }
                    }
                    className="absolute inset-0 rounded-[7px] bg-[var(--sky-2)]"
                  />
                )}
                <SquaresFour size={16} weight="bold" className="relative z-10" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "list"}
                aria-label="Tampilan ringkas"
                onClick={() => setViewMode("list")}
                className={cn(
                  "relative flex-1 inline-flex items-center justify-center min-h-[34px] rounded-[7px] cursor-pointer transition-colors",
                  viewMode === "list" ? "text-[var(--sky-elevated)]" : "text-[var(--sky-2)] hover:text-[var(--sky-1)]"
                )}
              >
                {viewMode === "list" && (
                  <motion.span
                    layoutId="etalase-view-pill"
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 450, damping: 34 }
                    }
                    className="absolute inset-0 rounded-[7px] bg-[var(--sky-2)]"
                  />
                )}
                <Rows size={16} weight="bold" className="relative z-10" aria-hidden="true" />
              </button>
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetAllFilters}
                aria-label="Reset semua filter"
                title="Reset filter"
                className="inline-flex items-center justify-center h-[42px] w-[42px] shrink-0 rounded-[var(--radius-input)] catalog-btn-ghost cursor-pointer"
              >
                <ArrowCounterClockwise size={17} weight="bold" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {showMap && (
          <motion.div
            key="etalase-cluster-map"
            initial={prefersReduced ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <LocalClusterMap
              clusters={clusterNodes}
              selectedId={area}
              onSelect={(nextAreaId) => setArea(nextAreaId)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap items-center justify-between gap-4 px-1">
        <p className="body-5 text-[var(--sky-2)]" aria-live="polite">
          Menampilkan <strong className="num text-[var(--sky-1)]">{filtered.length}</strong>{" "}
          etalase UMKM terverifikasi
          {onlySaved ? " dari daftar tersimpan Anda" : ""}
        </p>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="caption-4 font-semibold text-[var(--sky-3)] hover:text-[var(--sky-1)] cursor-pointer transition-colors"
          >
            Hapus filter aktif
          </button>
        )}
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
            <Button variant="secondary" onClick={resetAllFilters}>
              Tampilkan Semua Etalase
            </Button>
          }
        />
      ) : (
        <div
          className={cn(
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              : "flex flex-col gap-4"
          )}
        >
          {filtered.map((umkm) => {
            const isSaved = savedIds.includes(umkm.id);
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
                className={cn(
                  "group catalog-card cv-auto overflow-hidden flex",
                  viewMode === "grid" ? "flex-col" : "flex-col md:flex-row"
                )}
              >
                <div
                  className={cn(
                    "card-media-frame relative shrink-0",
                    viewMode === "grid"
                      ? "aspect-[4/3] w-full"
                      : "aspect-[4/3] md:aspect-auto md:w-64"
                  )}
                >
                  <Link href={`/etalase/${umkm.slug}`} className="relative block w-full h-full min-h-[180px]">
                    <Image
                      src={umkm.fotoSampul}
                      alt={`Etalase ${umkm.namaUsaha}`}
                      fill
                      sizes={
                        viewMode === "grid"
                          ? "(min-width: 1024px) 32vw, (min-width: 768px) 48vw, 100vw"
                          : "(min-width: 768px) 256px, 100vw"
                      }
                      className="object-cover card-media-img"
                    />
                  </Link>

                  {openStatus && (
                    <span
                      className={cn(
                        "absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-pill)] border caption-4 font-semibold",
                        openStatus.isOpen
                          ? "bg-[var(--sky-5)] border-[var(--sky-1)] text-[var(--sky-1)]"
                          : "bg-[var(--sky-elevated)] border-[var(--sky-rule-2)] text-[var(--sky-2)]"
                      )}
                    >
                      <Clock size={12} weight={openStatus.isOpen ? "fill" : "regular"} aria-hidden="true" />
                      <span>{openStatus.label}</span>
                    </span>
                  )}

                  <motion.button
                    type="button"
                    whileTap={prefersReduced ? undefined : { scale: 0.88 }}
                    onClick={() => toggleBookmark(umkm.id)}
                    aria-pressed={isSaved}
                    aria-label={isSaved ? `Hapus ${umkm.namaUsaha} dari simpanan` : `Simpan ${umkm.namaUsaha}`}
                    className={cn(
                      "absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer transition-colors",
                      isSaved
                        ? "border-[var(--sky-1)] bg-[var(--sky-5)] text-[var(--sky-1)]"
                        : "border-[var(--sky-rule-2)] bg-[var(--sky-elevated)] text-[var(--sky-1)] hover:bg-[var(--sky-6)]"
                    )}
                  >
                    <BookmarkSimple size={17} weight={isSaved ? "fill" : "regular"} aria-hidden="true" />
                  </motion.button>

                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-[var(--radius-pill)] catalog-badge-deep caption-5 font-mono num">
                    <Storefront size={12} weight="regular" aria-hidden="true" />
                    <span>{umkm.jumlahProduk} menu</span>
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 caption-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-[var(--radius-pill)] catalog-badge-mist font-semibold truncate">
                        {umkm.kategoriNama}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[var(--sky-3)] shrink-0 font-medium">
                        <MapPin size={13} weight="fill" aria-hidden="true" />
                        <span>{umkm.lokasiNama}</span>
                      </span>
                    </div>

                    <h2 className="title-1 text-[var(--sky-1)]">
                      <Link href={`/etalase/${umkm.slug}`} className="no-underline inline-flex items-center gap-1.5">
                        <span className="link-draw">{umkm.namaUsaha}</span>
                        <CheckCircle size={16} weight="fill" aria-hidden="true" className="text-[var(--sky-4)] shrink-0" />
                      </Link>
                    </h2>

                    <p className="body-6 text-[var(--sky-2)] line-clamp-2">{umkm.deskripsi}</p>
                  </div>

                  <div className="pt-3.5 border-t border-[var(--sky-rule)] flex items-center justify-between gap-3">
                    {umkm.hargaMulai !== null ? (
                      <div className="flex flex-col">
                        <span className="caption-5 text-[var(--sky-3)]">Mulai dari</span>
                        <span className="body-4 font-mono num font-semibold text-[var(--sky-1)]">
                          {formatRupiah(umkm.hargaMulai)}
                        </span>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 caption-4 text-[var(--sky-3)]">
                        <Clock size={14} weight="regular" aria-hidden="true" />
                        <span>{umkm.jamBuka}</span>
                      </span>
                    )}
                    <Link
                      href={`/etalase/${umkm.slug}`}
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[var(--radius-pill)] catalog-btn-sky body-5 font-semibold no-underline shrink-0"
                    >
                      <span>Buka Etalase</span>
                      <ArrowUpRight size={15} weight="bold" className="m-arrow" aria-hidden="true" />
                    </Link>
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
