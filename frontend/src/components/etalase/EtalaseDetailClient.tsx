"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  MapPin,
  Clock,
  CheckCircle,
  Copy,
  WhatsappLogo,
  ArrowLeft,
  MagnifyingGlassPlus,
  Palette,
  QrCode,
  DownloadSimple,
  Plus,
  Minus,
  ClipboardText,
  Trash,
} from "@phosphor-icons/react";
import { formatRupiah, sanitizeContactHref } from "@/lib/validators";
import { buildGoogleMapsExternalUrl } from "@/lib/maps";
import { getStoreOpenStatus } from "@/lib/open-hours";
import { resolveStorefrontTheme } from "@/lib/storefront-themes";
import { useWibNow } from "@/lib/use-wib-clock";
import { cn } from "@/lib/cn";
import {
  buildMultiItemWhatsAppHref,
  calculateOrderEstimate,
  type OrderNoteItem,
} from "@/lib/whatsapp-order";
import {
  addWaBagItem,
  clearWaBagStore,
  getServerWaBagSnapshot,
  getWaBagSnapshot,
  subscribeWaBag,
} from "@/lib/wa-bag-store";
import { DialogModal } from "@/components/ui/DialogModal";
import { Button } from "@/components/ui/Button";

const emptySubscribe = () => () => {};

interface ProductItem {
  id: string;
  nama: string;
  harga: number;
  deskripsi: string;
  foto: string;
}

interface EtalaseDetailProps {
  umkm: {
    id: string;
    slug: string;
    namaUsaha: string;
    deskripsi: string;
    kategoriNama: string;
    kategoriSlug?: string;
    temaEtalase?: string;
    isThemePreview?: boolean;
    lokasiNama: string;
    alamatLengkap: string;
    jamBuka: string;
    kontak: string;
    fotoSampul: string;
    jumlahKunjungan: number;
    produk: ProductItem[];
  };
}

export function EtalaseDetailClient({ umkm }: EtalaseDetailProps) {
  const activeTheme = resolveStorefrontTheme(umkm.temaEtalase, umkm.kategoriSlug);
  const wibNow = useWibNow();
  const openStatus = wibNow ? getStoreOpenStatus(umkm.jamBuka, wibNow) : null;
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [copiedPhone, setCopiedPhone] = React.useState(false);
  const [selectedProduct, setSelectedProduct] = React.useState<ProductItem | null>(null);
  const [qrOpen, setQrOpen] = React.useState(false);
  const bagEntries = React.useSyncExternalStore(
    subscribeWaBag,
    getWaBagSnapshot,
    getServerWaBagSnapshot
  );
  const [buyerNote, setBuyerNote] = React.useState("");
  const qrPosterRef = React.useRef<HTMLDivElement>(null);
  const linkTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const phoneTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (linkTimerRef.current) clearTimeout(linkTimerRef.current);
      if (phoneTimerRef.current) clearTimeout(phoneTimerRef.current);
    };
  }, []);

  const origin = React.useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => ""
  );
  const shareUrl = origin ? `${origin}/etalase/${umkm.slug}` : `/etalase/${umkm.slug}`;

  // Record storefront visit once per browser session per storefront, preserving QR vs direktori source
  React.useEffect(() => {
    const storageKey = `plp_visit_${umkm.slug}`;
    try {
      if (window.sessionStorage.getItem(storageKey)) return;
      window.sessionStorage.setItem(storageKey, "1");
    } catch {
      // lanjutkan jika sessionStorage dibatasi
    }
    const rawSrc = new URLSearchParams(window.location.search).get("src");
    const sumber = rawSrc === "qr" || rawSrc === "tautan" ? rawSrc : "direktori";

    const controller = new AbortController();
    fetch(`/api/etalase/${encodeURIComponent(umkm.slug)}/kunjungan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sumber }),
      signal: controller.signal,
    }).catch(() => {});
    return () => controller.abort();
  }, [umkm.slug]);

  const baseContactHref = sanitizeContactHref(umkm.kontak);

  function adjustQty(product: ProductItem, delta: number) {
    addWaBagItem(
      {
        storeSlug: umkm.slug,
        storeName: umkm.namaUsaha,
        storeContact: umkm.kontak,
        productId: product.id,
        productName: product.nama,
        harga: product.harga,
        foto: product.foto || umkm.fotoSampul,
      },
      delta
    );
  }

  const storeQtyMap = React.useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of bagEntries) {
      if (item.storeSlug === umkm.slug) {
        map[item.productId] = item.qty;
      }
    }
    return map;
  }, [bagEntries, umkm.slug]);

  const selectedItems: OrderNoteItem[] = React.useMemo(
    () =>
      umkm.produk
        .filter((p) => (storeQtyMap[p.id] || 0) > 0)
        .map((p) => ({
          id: p.id,
          nama: p.nama,
          harga: p.harga,
          qty: storeQtyMap[p.id] || 0,
        })),
    [umkm.produk, storeQtyMap]
  );

  const themedStageStyle = React.useMemo(
    () =>
      ({
        ...activeTheme.vars,
        "--color-paper": activeTheme.vars["--store-bg"],
        "--color-paper-elevated": activeTheme.vars["--store-surface"],
        "--color-paper-2": activeTheme.vars["--store-surface-2"],
        "--surface-elevated": activeTheme.vars["--store-surface"],
        "--surface-canvas": activeTheme.vars["--store-bg"],
        "--color-ink": activeTheme.vars["--store-ink"],
        "--color-ink-2": activeTheme.vars["--store-muted"],
        "--color-muted": activeTheme.vars["--store-muted"],
        "--color-rule": activeTheme.vars["--store-rule"],
        "--color-rule-2": activeTheme.vars["--store-rule"],
        "--color-accent": activeTheme.vars["--store-accent"],
        "--color-accent-hover": activeTheme.vars["--store-accent"],
        "--color-accent-ink": activeTheme.vars["--store-accent-ink"],
        "--color-accent-subtle": activeTheme.vars["--store-surface-2"],
        backgroundColor: activeTheme.vars["--store-bg"],
        borderColor: activeTheme.vars["--store-rule"],
        color: activeTheme.vars["--store-ink"],
      }) as React.CSSProperties,
    [activeTheme]
  );

  const orderSummary = React.useMemo(
    () => calculateOrderEstimate(selectedItems),
    [selectedItems]
  );

  const primaryWhatsAppHref = React.useMemo(
    () =>
      selectedItems.length > 0
        ? buildMultiItemWhatsAppHref({
            baseHref: baseContactHref,
            umkmNama: umkm.namaUsaha,
            items: selectedItems,
            buyerNote,
            storefrontUrl: shareUrl,
          })
        : baseContactHref,
    [selectedItems, baseContactHref, umkm.namaUsaha, buyerNote, shareUrl]
  );

  function buildProductContactHref(productName: string) {
    if (baseContactHref.startsWith("https://wa.me/")) {
      const text = encodeURIComponent(
        `Halo ${umkm.namaUsaha}, saya tertarik dengan produk "${productName}" yang tampil di Pasar Lokal Pintar.`
      );
      return `${baseContactHref}?text=${text}`;
    }
    return baseContactHref;
  }

  async function handleCopyShare() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      if (linkTimerRef.current) clearTimeout(linkTimerRef.current);
      linkTimerRef.current = setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // ignore clipboard denial
    }
  }

  async function handleCopyContact() {
    try {
      await navigator.clipboard.writeText(umkm.kontak);
      setCopiedPhone(true);
      if (phoneTimerRef.current) clearTimeout(phoneTimerRef.current);
      phoneTimerRef.current = setTimeout(() => setCopiedPhone(false), 2500);
    } catch {
      // ignore
    }
  }

  function handleDownloadQr() {
    const svg = qrPosterRef.current?.querySelector("svg");
    if (!svg) return;
    const svgStr = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `qr-etalase-${umkm.slug}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const statusBadges = (
    <div className="flex flex-wrap items-center gap-2">
      <span className="px-3 py-1 rounded-[var(--radius-pill)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] caption-4 text-[var(--color-ink)] font-semibold">
        {umkm.kategoriNama}
      </span>
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-pill)] bg-[var(--color-success-subtle)] caption-4 text-[var(--color-success)] font-semibold">
        <CheckCircle size={15} weight="fill" aria-hidden="true" />
        <span>Terverifikasi Kurator</span>
      </span>
      {openStatus && (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-pill)] border caption-4 font-semibold",
            openStatus.isOpen
              ? "border-[var(--color-success)] bg-[var(--color-success-subtle)] text-[var(--color-success)]"
              : "border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink-2)]"
          )}
        >
          <Clock size={13} weight={openStatus.isOpen ? "fill" : "regular"} aria-hidden="true" />
          <span>
            {openStatus.label} ({openStatus.detail})
          </span>
        </span>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/etalase"
          className="inline-flex items-center gap-2 min-h-[40px] body-5 text-[var(--color-ink-2)] no-underline hover:text-[var(--color-ink)]"
        >
          <ArrowLeft size={16} weight="regular" aria-hidden="true" />
          <span>Kembali ke Direktori Etalase</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--color-rule)] bg-[var(--color-paper-2)] caption-4 font-semibold text-[var(--color-ink-2)]">
            <Palette size={14} weight="duotone" aria-hidden="true" className="text-[var(--color-accent)]" />
            <span>
              {umkm.isThemePreview ? `Pratinjau Tema: ${activeTheme.name}` : `Tema Toko: ${activeTheme.name}`}
            </span>
          </span>
          {umkm.isThemePreview && (
            <Link
              href={`/etalase/${umkm.slug}`}
              className="px-3 py-1 rounded-full border border-[var(--color-rule)] bg-[var(--color-paper-elevated)] caption-4 font-bold text-[var(--color-accent)] no-underline hover:border-[var(--color-accent)]"
            >
              Reset ke Tema Asli
            </Link>
          )}
        </div>
      </div>

      {/* Themed Storefront Stage */}
      <div
        data-workspace-theme={activeTheme.isDark ? "dark" : undefined}
        style={themedStageStyle}
        className={cn(
          "border p-5 sm:p-8 space-y-10 transition-colors",
          activeTheme.isBrutalist ? "rounded-[14px] brutalist-card border-[1.5px]" : "rounded-[24px]",
          activeTheme.isDark && "workspace-scope"
        )}
      >
        {/* Distinct Storefront Theme Header Layouts */}
        {activeTheme.headerLayout === "brutalist-grid" ? (
          <section
            style={{
              background: activeTheme.vars["--store-hero-grad"],
              borderColor: activeTheme.vars["--store-rule"],
              color: activeTheme.vars["--store-ink"],
            }}
            className="rounded-[12px] border-[1.5px] overflow-hidden"
          >
            <div
              style={{
                borderColor: activeTheme.vars["--store-rule"],
                backgroundColor: activeTheme.vars["--store-surface-2"],
              }}
              className="px-5 py-2.5 border-b-[1.5px] flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  style={{
                    backgroundColor: activeTheme.vars["--store-accent"],
                    color: activeTheme.vars["--store-accent-ink"],
                  }}
                  className="px-2 py-0.5 rounded-[5px] font-mono text-[11px] font-bold shrink-0"
                >
                  {activeTheme.badge}
                </span>
                <span
                  style={{ color: activeTheme.vars["--store-muted"] }}
                  className="text-xs font-medium truncate num"
                >
                  {umkm.lokasiNama} / {umkm.jumlahKunjungan.toLocaleString("id-ID")} kunjungan
                </span>
              </div>
              <span className="brutalist-corner-plus shrink-0" aria-hidden="true" />
            </div>

            <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-4">
                {statusBadges}
                <h1 className="heading-1">{umkm.namaUsaha}</h1>
                <p style={{ color: activeTheme.vars["--store-muted"] }} className="body-3">
                  {umkm.deskripsi}
                </p>
              </div>
              <div
                style={{ borderColor: activeTheme.vars["--store-rule"] }}
                className="lg:col-span-5 relative aspect-[16/10] rounded-[10px] overflow-hidden border-[1.5px]"
              >
                <Image
                  src={umkm.fotoSampul}
                  alt={`Foto sampul usaha ${umkm.namaUsaha}`}
                  fill
                  priority
                  fetchPriority="high"
                  sizes="(min-width: 1024px) 42vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>
          </section>
        ) : activeTheme.headerLayout === "split-warm" ? (
          <section
            style={{
              background: activeTheme.vars["--store-hero-grad"],
              borderColor: activeTheme.vars["--store-rule"],
              color: activeTheme.vars["--store-ink"],
            }}
            className="rounded-[20px] border p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          >
            <div className="lg:col-span-6 space-y-4">
              {statusBadges}
              <h1 className="heading-1">{umkm.namaUsaha}</h1>
              <p style={{ color: activeTheme.vars["--store-muted"] }} className="body-3">
                {umkm.deskripsi}
              </p>
              <p style={{ color: activeTheme.vars["--store-muted"] }} className="caption-4 font-mono num">
                {umkm.lokasiNama}, {umkm.jumlahKunjungan.toLocaleString("id-ID")} kunjungan
              </p>
            </div>
            <div
              style={{ borderColor: activeTheme.vars["--store-rule"] }}
              className="lg:col-span-6 relative aspect-[16/10] rounded-2xl overflow-hidden border-2 shadow-[var(--shadow-elevated)]"
            >
              <Image
                src={umkm.fotoSampul}
                alt={`Foto sampul usaha ${umkm.namaUsaha}`}
                fill
                priority
                fetchPriority="high"
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover"
              />
            </div>
          </section>
        ) : activeTheme.headerLayout === "centered-gallery" ? (
          <section className="space-y-6 text-center max-w-[78ch] mx-auto">
            <div className="flex justify-center">{statusBadges}</div>
            <h1 className="heading-1 text-[var(--color-ink)]">{umkm.namaUsaha}</h1>
            <p className="body-3 text-[var(--color-ink-2)] mx-auto max-w-[60ch]">{umkm.deskripsi}</p>
            <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-[var(--color-rule)] shadow-[var(--shadow-card)]">
              <Image
                src={umkm.fotoSampul}
                alt={`Foto sampul usaha ${umkm.namaUsaha}`}
                fill
                priority
                fetchPriority="high"
                sizes="(min-width: 1024px) 70vw, 100vw"
                className="object-cover"
              />
            </div>
          </section>
        ) : (
          <section
            style={{ background: activeTheme.vars["--store-hero-grad"] }}
            className="rounded-[20px] p-6 sm:p-8 border border-[var(--halo-stage-border)] text-[var(--color-accent-ink)] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-[var(--shadow-elevated)]"
          >
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="halo-pill-ctrl px-3 py-1 rounded-full text-xs font-bold text-[var(--att-rose)]">
                  {umkm.kategoriNama}
                </span>
                <span className="halo-pill-ctrl inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-[var(--color-accent-ink)]">
                  <CheckCircle size={14} weight="fill" aria-hidden="true" />
                  <span>Terverifikasi Kurator</span>
                </span>
                <span className="text-xs font-mono num text-[var(--color-on-navy-muted)]">
                  {umkm.jumlahKunjungan.toLocaleString("id-ID")} kunjungan
                </span>
              </div>
              <h1 className="heading-1 text-[var(--color-accent-ink)]">{umkm.namaUsaha}</h1>
              <p className="body-3 text-[var(--color-on-navy-muted)] max-w-[56ch]">{umkm.deskripsi}</p>
            </div>
            <div className="lg:col-span-5 relative aspect-[16/10] rounded-2xl overflow-hidden border border-[var(--halo-pill-border)] shadow-[var(--shadow-elevated)]">
              <Image
                src={umkm.fotoSampul}
                alt={`Foto sampul usaha ${umkm.namaUsaha}`}
                fill
                priority
                fetchPriority="high"
                sizes="(min-width: 1024px) 42vw, 100vw"
                className="object-cover"
              />
            </div>
          </section>
        )}

        {/* Storefront Catalog & Sticky Contact Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-8">
            {/* Product Catalog */}
            <section
              aria-labelledby="katalog-heading"
              className="space-y-6"
            >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="katalog-heading" className="heading-3 text-[var(--color-ink)]">
                Daftar Menu &amp; Produk ({umkm.produk.length})
              </h2>
              <span className="caption-2">
                Klik Catat pada produk yang diinginkan, lalu kirim daftar pesanan langsung ke
                WhatsApp pemilik
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {umkm.produk.map((item) => {
                const qty = storeQtyMap[item.id] || 0;
                return (
                <article
                  key={item.id}
                  className={cn(
                    "group overflow-hidden flex flex-col",
                    activeTheme.isBrutalist
                      ? "brutalist-card rounded-[12px]"
                      : "surface-interactive"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(item)}
                    className="card-media-frame aspect-[4/3] w-full cursor-pointer text-left"
                    aria-label={`Perbesar foto ${item.nama}`}
                  >
                    <Image
                      src={item.foto}
                      alt={item.nama}
                      fill
                      sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw"
                      className="object-cover card-media-img"
                    />
                    <span className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-paper-elevated)] border border-[var(--color-rule)] text-[var(--color-ink)]">
                      <MagnifyingGlassPlus size={18} weight="regular" aria-hidden="true" />
                    </span>
                  </button>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="title-2 text-[var(--color-ink)]">{item.nama}</h3>
                      <p className="body-6 text-[var(--color-ink-2)]">{item.deskripsi}</p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--color-rule)]">
                      <p className="title-2 font-mono text-[var(--color-ink)] num">
                        {formatRupiah(item.harga)}
                      </p>
                      <div className="flex items-center gap-2">
                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => adjustQty(item, 1)}
                            className="btn btn--secondary btn--sm hit-target"
                            aria-label={`Tambah ${item.nama} ke catatan pesanan`}
                          >
                            <Plus size={14} weight="bold" aria-hidden="true" />
                            <span>Catat</span>
                          </button>
                        ) : (
                          <div
                            className="inline-flex items-center gap-1 rounded-[var(--radius-input)] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] px-1.5 py-1"
                            aria-label={`Jumlah catatan ${item.nama}`}
                          >
                            <button
                              type="button"
                              onClick={() => adjustQty(item, -1)}
                              aria-label={`Kurangi jumlah ${item.nama}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] bg-[var(--surface-elevated)] text-[var(--color-ink)] cursor-pointer"
                            >
                              <Minus size={13} weight="bold" aria-hidden="true" />
                            </button>
                            <span className="min-w-[24px] text-center font-mono text-[var(--text-sm)] font-semibold num text-[var(--color-ink)]">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => adjustQty(item, 1)}
                              aria-label={`Tambah jumlah ${item.nama}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] bg-[var(--color-accent)] text-[var(--color-accent-ink)] cursor-pointer"
                            >
                              <Plus size={13} weight="bold" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                        <a
                          href={buildProductContactHref(item.nama)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="caption-4 text-[var(--color-accent)] font-semibold hover:underline"
                        >
                          Tanya
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
                );
              })}
            </div>
          </section>
        </div>

        {/* Sticky Contact, Location & QR Studio Sidebar */}
        <aside
          className={cn(
            "lg:col-span-4 lg:sticky lg:top-24 p-6 space-y-5",
            activeTheme.isBrutalist
              ? "brutalist-card rounded-[12px]"
              : "surface-elevated"
          )}
        >
          <div className="space-y-1 pb-4 border-b border-[var(--color-rule)]">
            <h2 className="title-1 text-[var(--color-ink)]">Kontak {umkm.namaUsaha}</h2>
            <p className="caption-4">Hubungi pemilik gerai secara langsung</p>
          </div>

          <dl className="space-y-4">
            <div className="flex items-start gap-2.5">
              <MapPin
                size={18}
                weight="regular"
                aria-hidden="true"
                className="text-[var(--color-accent)] shrink-0 mt-0.5"
              />
              <div>
                <dt className="caption-4">Alamat Gerai</dt>
                <dd className="body-5 text-[var(--color-ink)]">{umkm.alamatLengkap}</dd>
                <dd className="caption-4">{umkm.lokasiNama}</dd>
                <dd className="pt-1">
                  <a
                    href={buildGoogleMapsExternalUrl(
                      `${umkm.alamatLengkap}, ${umkm.lokasiNama}, Semarang`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="caption-4 text-[var(--color-accent)] font-semibold hover:underline"
                  >
                    Lihat lokasi di Google Maps
                  </a>
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock
                size={18}
                weight="regular"
                aria-hidden="true"
                className="text-[var(--color-accent)] shrink-0 mt-0.5"
              />
              <div>
                <dt className="caption-4">Jam Operasional</dt>
                <dd className="body-5 text-[var(--color-ink)]">{umkm.jamBuka}</dd>
              </div>
            </div>
          </dl>

          {/* Multi-Item Order Note Builder (BR-06 compliant: text note for WhatsApp, no checkout) */}
          {selectedItems.length > 0 && (
            <div className="rounded-[var(--radius-input)] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 body-4 text-[var(--color-ink)]">
                  <ClipboardText
                    size={16}
                    weight="fill"
                    aria-hidden="true"
                    className="text-[var(--color-accent)]"
                  />
                  <span>Catatan Pesanan ({orderSummary.totalItems} item)</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    clearWaBagStore(umkm.slug);
                    setBuyerNote("");
                  }}
                  className="inline-flex items-center gap-1 caption-4 text-[var(--color-ink-2)] hover:text-[var(--color-ink)] cursor-pointer"
                >
                  <Trash size={13} weight="regular" aria-hidden="true" />
                  <span>Kosongkan</span>
                </button>
              </div>

              <ul className="space-y-1.5 divide-y divide-[var(--color-rule)]">
                {selectedItems.map((it) => (
                  <li key={it.id} className="pt-1.5 first:pt-0 flex items-center justify-between gap-2 caption-4">
                    <span className="text-[var(--color-ink)] truncate">
                      {it.qty}x {it.nama}
                    </span>
                    <span className="font-mono num text-[var(--color-ink)] shrink-0">
                      {formatRupiah(it.qty * it.harga)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 border-t border-[var(--color-rule)] flex items-baseline justify-between gap-2">
                <span className="caption-4">Perkiraan referensi</span>
                <span className="title-3 font-mono num text-[var(--color-ink)]">
                  {formatRupiah(orderSummary.estimatedTotal)}
                </span>
              </div>

              <div>
                <label htmlFor="catatan-wa-pembeli" className="visually-hidden">
                  Catatan singkat untuk penjual
                </label>
                <input
                  id="catatan-wa-pembeli"
                  type="text"
                  value={buyerNote}
                  onChange={(e) => setBuyerNote(e.target.value)}
                  placeholder="Catatan singkat, mis. ambil pukul 16.00..."
                  className="input-field min-h-[38px] text-[var(--text-sm)]"
                />
              </div>
            </div>
          )}

          <div className="space-y-2.5 pt-2">
            <a
              href={primaryWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary btn--lg w-full"
            >
              <WhatsappLogo size={20} weight="regular" aria-hidden="true" />
              <span>
                {selectedItems.length > 0
                  ? `Kirim Daftar (${orderSummary.totalItems} Item) via WA`
                  : "Hubungi via WhatsApp"}
              </span>
            </a>

            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={handleCopyContact}>
                <Copy size={15} weight="regular" aria-hidden="true" />
                <span>{copiedPhone ? "Tersalin" : "Salin Nomor"}</span>
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={handleCopyShare}>
                <Copy size={15} weight="regular" aria-hidden="true" />
                <span>{copiedLink ? "Tersalin" : "Salin Tautan"}</span>
              </Button>
            </div>

            <Button
              type="button"
              variant="quiet"
              size="sm"
              className="w-full border border-[var(--color-rule)]"
              onClick={() => setQrOpen(true)}
            >
              <QrCode size={16} weight="regular" aria-hidden="true" />
              <span>Tampilkan &amp; Unduh QR Etalase</span>
            </Button>
          </div>

          <p className="caption-4 pt-3 border-t border-[var(--color-rule)]">
            Pemesanan dan pembayaran disepakati langsung antara pembeli dan pemilik UMKM tanpa
            biaya potongan platform.
          </p>
        </aside>
        </div>
      </div>

      {/* Product Lightbox Modal */}
      <DialogModal
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        title={selectedProduct?.nama ?? "Detail Produk"}
        description={selectedProduct ? formatRupiah(selectedProduct.harga) : undefined}
      >
        {selectedProduct && (
          <div className="space-y-4">
            <div className="relative aspect-[4/3] rounded-[8px] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
              <Image
                src={selectedProduct.foto}
                alt={selectedProduct.nama}
                fill
                sizes="(min-width: 640px) 520px, 90vw"
                className="object-cover"
              />
            </div>
            <p className="body-3 text-[var(--color-ink-2)]">{selectedProduct.deskripsi}</p>
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setSelectedProduct(null)}>
                Tutup
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  adjustQty(selectedProduct, 1);
                  setSelectedProduct(null);
                }}
              >
                <Plus size={16} weight="bold" aria-hidden="true" />
                <span>Tambah ke Catatan WA</span>
              </Button>
              <a
                href={buildProductContactHref(selectedProduct.nama)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary whitespace-nowrap"
              >
                <WhatsappLogo size={18} weight="regular" aria-hidden="true" />
                <span>Tanya Produk Ini via WA</span>
              </a>
            </div>
          </div>
        )}
      </DialogModal>

      {/* Printable QR Etalase Poster Modal */}
      <DialogModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        title={`QR Etalase ${umkm.namaUsaha}`}
        description="Pindai dari ponsel untuk membuka katalog produk ini secara langsung."
      >
        <div className="space-y-5 flex flex-col items-center text-center">
          <div
            ref={qrPosterRef}
            className="p-6 rounded-[12px] border border-[var(--color-rule)] bg-[var(--color-paper-elevated)] text-[var(--color-ink)]"
          >
            <QRCodeSVG value={`${shareUrl}?src=qr`} size={200} bgColor="transparent" fgColor="currentColor" level="M" />
          </div>
          <p className="font-mono text-[var(--text-xs)] text-[var(--color-ink-2)] break-all bg-[var(--color-paper-2)] px-3 py-2 rounded-[8px] border border-[var(--color-rule)] w-full">
            {shareUrl}
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 w-full">
            <Button type="button" variant="secondary" onClick={handleCopyShare}>
              <Copy size={16} weight="regular" aria-hidden="true" />
              <span>{copiedLink ? "Tautan Tersalin" : "Salin Tautan"}</span>
            </Button>
            <Button type="button" variant="primary" onClick={handleDownloadQr}>
              <DownloadSimple size={16} weight="regular" aria-hidden="true" />
              <span>Unduh QR SVG</span>
            </Button>
          </div>
        </div>
      </DialogModal>
    </div>
  );
}
