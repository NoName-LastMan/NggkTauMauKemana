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
  QrCode,
  DownloadSimple,
} from "@phosphor-icons/react";
import { formatRupiah, sanitizeContactHref } from "@/lib/validators";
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
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [copiedPhone, setCopiedPhone] = React.useState(false);
  const [selectedProduct, setSelectedProduct] = React.useState<ProductItem | null>(null);
  const [qrOpen, setQrOpen] = React.useState(false);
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

  return (
    <div className="space-y-12">
      <div>
        <Link
          href="/etalase"
          className="inline-flex items-center gap-2 min-h-[44px] body-5 text-[var(--color-ink-2)] no-underline hover:text-[var(--color-ink)]"
        >
          <ArrowLeft size={16} weight="regular" aria-hidden="true" />
          <span>Kembali ke Direktori Etalase</span>
        </Link>
      </div>

      {/* Editorial Magazine Storefront Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-10">
          {/* Wide Hero Cover */}
          <section className="space-y-6">
            <div className="relative aspect-[16/10] rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper-2)] shadow-[var(--shadow-elevated)]">
              <Image
                src={umkm.fotoSampul}
                alt={`Foto sampul usaha ${umkm.namaUsaha}`}
                fill
                priority
                fetchPriority="high"
                sizes="(min-width: 1024px) 66vw, 100vw"
                className="object-cover"
              />
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-[var(--radius-pill)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] caption-4 text-[var(--color-ink)]">
                  {umkm.kategoriNama}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] caption-4 text-[var(--color-accent)]">
                  <CheckCircle size={15} weight="fill" aria-hidden="true" />
                  <span>Terverifikasi Kurator</span>
                </span>
                <span className="caption-4 font-mono num ml-auto">
                  {umkm.jumlahKunjungan.toLocaleString("id-ID")} kunjungan
                </span>
              </div>

              <h1 className="heading-1 text-[var(--color-ink)]">{umkm.namaUsaha}</h1>
              <p className="body-3 text-[var(--color-ink-2)] max-w-[60ch]">{umkm.deskripsi}</p>
            </div>
          </section>

          {/* Product Catalog */}
          <section
            aria-labelledby="katalog-heading"
            className="space-y-6 pt-8 border-t border-[var(--color-rule)]"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="katalog-heading" className="heading-3 text-[var(--color-ink)]">
                Katalog Produk ({umkm.produk.length})
              </h2>
              <span className="caption-2">Klik produk untuk memperbesar &amp; tanya pemilik</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {umkm.produk.map((item) => (
                <article key={item.id} className="group surface-interactive overflow-hidden flex flex-col">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(item)}
                    className="relative aspect-[4/3] w-full bg-[var(--color-paper-2)] overflow-hidden cursor-pointer text-left"
                    aria-label={`Perbesar foto ${item.nama}`}
                  >
                    <Image
                      src={item.foto}
                      alt={item.nama}
                      fill
                      sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw"
                      className="object-cover"
                    />
                    <span className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface-elevated)] border border-[var(--color-rule)] text-[var(--color-ink)] shadow-[var(--shadow-card)]">
                      <MagnifyingGlassPlus size={18} weight="regular" aria-hidden="true" />
                    </span>
                  </button>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="title-2 text-[var(--color-ink)]">{item.nama}</h3>
                      <p className="body-6 text-[var(--color-ink-2)]">{item.deskripsi}</p>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--color-rule)]">
                      <p className="title-2 font-mono text-[var(--color-ink)] num">
                        {formatRupiah(item.harga)}
                      </p>
                      <a
                        href={buildProductContactHref(item.nama)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="caption-4 text-[var(--color-accent)] font-semibold hover:underline"
                      >
                        Tanya produk
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Contact, Location & QR Studio Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 surface-elevated p-6 space-y-5">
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

          <div className="space-y-2.5 pt-2">
            <a
              href={baseContactHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary btn--lg w-full"
            >
              <WhatsappLogo size={20} weight="regular" aria-hidden="true" />
              <span>Hubungi via WhatsApp</span>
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
            className="p-6 rounded-[12px] border border-[var(--color-rule)] bg-[var(--color-paper)]"
          >
            <QRCodeSVG value={`${shareUrl}?src=qr`} size={200} bgColor="#FAF8F4" fgColor="#19221A" level="M" />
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
