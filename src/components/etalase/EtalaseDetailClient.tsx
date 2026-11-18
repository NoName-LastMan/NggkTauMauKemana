"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Clock,
  CheckCircle,
  Copy,
  WhatsappLogo,
  ArrowLeft,
  MagnifyingGlassPlus,
} from "@phosphor-icons/react";
import { formatRupiah, sanitizeContactHref } from "@/lib/validators";
import { DialogModal } from "@/components/ui/DialogModal";
import { Button } from "@/components/ui/Button";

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

  // FR-15: catat kunjungan etalase publik sekali saat halaman dibuka
  React.useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/etalase/${encodeURIComponent(umkm.slug)}/kunjungan`, {
      method: "POST",
      signal: controller.signal,
    }).catch(() => {});
    return () => controller.abort();
  }, [umkm.slug]);

  const contactHref = sanitizeContactHref(umkm.kontak);

  async function handleCopyShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // ignore clipboard denial
    }
  }

  async function handleCopyContact() {
    try {
      await navigator.clipboard.writeText(umkm.kontak);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2500);
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-12">
      <div>
        <Link
          href="/etalase"
          className="inline-flex items-center gap-2 min-h-[44px] body-5 text-[var(--color-ink-2)] no-underline hover:text-[var(--color-ink)]"
        >
          <ArrowLeft size={16} weight="regular" aria-hidden="true" />
          <span>Kembali ke Daftar Etalase</span>
        </Link>
      </div>

      {/* Storefront Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 relative aspect-[4/3] rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
          <Image
            src={umkm.fotoSampul}
            alt={`Foto sampul usaha ${umkm.namaUsaha}`}
            fill
            priority
            fetchPriority="high"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>

        <div className="lg:col-span-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-[var(--radius-pill)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] caption-4 text-[var(--color-ink)]">
              {umkm.kategoriNama}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] caption-4 text-[var(--color-accent)]">
              <CheckCircle size={15} weight="regular" aria-hidden="true" />
              <span>Terverifikasi Admin</span>
            </span>
          </div>

          <h1 className="heading-2 text-[var(--color-ink)]">{umkm.namaUsaha}</h1>
          <p className="body-3 text-[var(--color-ink-2)] max-w-[54ch]">{umkm.deskripsi}</p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-[var(--color-rule)]">
            <div className="flex items-start gap-2.5">
              <MapPin size={18} weight="regular" aria-hidden="true" className="text-[var(--color-accent)] shrink-0 mt-0.5" />
              <div>
                <dt className="caption-4">Lokasi Gerai</dt>
                <dd className="body-5 text-[var(--color-ink)]">{umkm.alamatLengkap}</dd>
                <dd className="caption-4">{umkm.lokasiNama}</dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock size={18} weight="regular" aria-hidden="true" className="text-[var(--color-accent)] shrink-0 mt-0.5" />
              <div>
                <dt className="caption-4">Jam Operasional</dt>
                <dd className="body-5 text-[var(--color-ink)]">{umkm.jamBuka}</dd>
                <dd className="caption-4 num">{umkm.jumlahKunjungan} kunjungan etalase</dd>
              </div>
            </div>
          </dl>

          {/* Direct Contact Actions (BR-06: strictly NO cart or checkout) */}
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={contactHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary btn--lg"
            >
              <WhatsappLogo size={20} weight="regular" aria-hidden="true" />
              <span>Hubungi Langsung Pemilik</span>
            </a>

            <Button type="button" variant="secondary" size="lg" onClick={handleCopyContact}>
              <Copy size={18} weight="regular" aria-hidden="true" />
              <span>{copiedPhone ? "Nomor Tersalin" : umkm.kontak}</span>
            </Button>

            <Button type="button" variant="quiet" size="md" onClick={handleCopyShare}>
              <Copy size={16} weight="regular" aria-hidden="true" />
              <span>{copiedLink ? "Tautan Tersalin" : "Salin Tautan Etalase"}</span>
            </Button>
          </div>

          <p className="caption-4">
            Pemesanan dan pembayaran dilakukan langsung antara pembeli dan pemilik UMKM di luar
            platform.
          </p>
        </div>
      </section>

      {/* Product Catalog */}
      <section aria-labelledby="katalog-heading" className="space-y-6 pt-6 border-t border-[var(--color-rule)]">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="katalog-heading" className="heading-4 text-[var(--color-ink)]">
            Katalog Produk ({umkm.produk.length})
          </h2>
          <span className="caption-2">Klik foto untuk memperbesar tampilan produk</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {umkm.produk.map((item) => (
            <article
              key={item.id}
              className="rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper)] flex flex-col"
            >
              <button
                type="button"
                onClick={() => setSelectedProduct(item)}
                className="relative aspect-[4/3] w-full bg-[var(--color-paper-2)] overflow-hidden cursor-pointer group text-left"
                aria-label={`Perbesar foto ${item.nama}`}
              >
                <Image
                  src={item.foto}
                  alt={item.nama}
                  fill
                  sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw"
                  className="object-cover"
                />
                <span className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-paper)] border border-[var(--color-rule)] text-[var(--color-ink)] opacity-90 group-hover:opacity-100">
                  <MagnifyingGlassPlus size={18} weight="regular" aria-hidden="true" />
                </span>
              </button>
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <h3 className="title-2 text-[var(--color-ink)]">{item.nama}</h3>
                  <p className="body-6 text-[var(--color-ink-2)]">{item.deskripsi}</p>
                </div>
                <p className="title-2 font-mono text-[var(--color-ink)] num pt-2 border-t border-[var(--color-rule)]">
                  {formatRupiah(item.harga)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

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
            <div className="flex justify-end">
              <a
                href={contactHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary whitespace-nowrap"
              >
                <WhatsappLogo size={18} weight="regular" aria-hidden="true" />
                <span>Tanya Pemilik</span>
              </a>
            </div>
          </div>
        )}
      </DialogModal>
    </div>
  );
}

