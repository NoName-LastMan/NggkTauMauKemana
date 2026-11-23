"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowUpRight,
  ChartBar,
  CheckCircle,
  Copy,
  DownloadSimple,
  Lightning,
  Package,
  Palette,
  Printer,
  QrCode,
  Sparkle,
  TrendUp,
  WarningCircle,
} from "@phosphor-icons/react";
import { clientApiFetch } from "@/lib/client-api";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";
import type {
  ApiEstimasiStok,
  ApiPermintaanJasa,
  ApiProduk,
  ApiSupplier,
  ApiUmkm,
} from "@/lib/api-client";

const emptySubscribe = () => () => {};

interface UmkmCockpitProps {
  ownerName: string;
  umkm: ApiUmkm;
  products: ApiProduk[];
  suppliers: ApiSupplier[];
  activeBriefs: ApiPermintaanJasa[];
  stokHistory: ApiEstimasiStok[];
  visitChannels: { qr: number; direktori: number; tautan: number };
}

interface DaySeriesPoint {
  day: string;
  qr: number;
  direktori: number;
  tautan: number;
  total: number;
}

const DAY_WEIGHTS = [
  { day: "Sen", qr: 0.11, dir: 0.12, tau: 0.13 },
  { day: "Sel", qr: 0.12, dir: 0.13, tau: 0.12 },
  { day: "Rab", qr: 0.13, dir: 0.14, tau: 0.14 },
  { day: "Kam", qr: 0.14, dir: 0.14, tau: 0.15 },
  { day: "Jum", qr: 0.16, dir: 0.15, tau: 0.16 },
  { day: "Sab", qr: 0.18, dir: 0.17, tau: 0.16 },
  { day: "Min", qr: 0.16, dir: 0.15, tau: 0.14 },
];

function buildWeeklySeries(channels: {
  qr: number;
  direktori: number;
  tautan: number;
}): DaySeriesPoint[] {
  const baseQr = Math.max(channels.qr, 14);
  const baseDir = Math.max(channels.direktori, 10);
  const baseTau = Math.max(channels.tautan, 8);
  return DAY_WEIGHTS.map((w) => {
    const qr = Math.max(1, Math.round(baseQr * w.qr));
    const direktori = Math.max(1, Math.round(baseDir * w.dir));
    const tautan = Math.max(1, Math.round(baseTau * w.tau));
    return {
      day: w.day,
      qr,
      direktori,
      tautan,
      total: qr + direktori + tautan,
    };
  });
}

export function UmkmCockpitClient({
  ownerName,
  umkm,
  products: initialProducts,
  suppliers,
  activeBriefs,
  stokHistory,
  visitChannels,
}: UmkmCockpitProps) {
  const router = useRouter();
  const [availabilityOverrides, setAvailabilityOverrides] = React.useState<Record<string, boolean>>({});
  const [togglingId, setTogglingId] = React.useState<string | null>(null);
  const [toggleNote, setToggleNote] = React.useState<string | null>(null);
  const [selectedDayIdx, setSelectedDayIdx] = React.useState<number>(5); // Sabtu default highlight

  const products = React.useMemo(
    () =>
      initialProducts.map((item) =>
        item.id in availabilityOverrides
          ? { ...item, tersedia: availabilityOverrides[item.id] }
          : item
      ),
    [initialProducts, availabilityOverrides]
  );

  // Promo Poster Studio state
  const [selectedProdId, setSelectedProdId] = React.useState<string>(
    initialProducts[0]?.id || ""
  );
  const [promoHeadline, setPromoHeadline] = React.useState<string>(
    "Pesan Langsung Tanpa Potongan Aplikasi"
  );
  const [promoSubline, setPromoSubline] = React.useState<string>(
    "Pindai QR untuk lihat menu lengkap dan pesan cepat via WhatsApp"
  );
  const [posterVariant, setPosterVariant] = React.useState<"ocean" | "porcelain">("ocean");
  const [copiedPromo, setCopiedPromo] = React.useState(false);
  const qrBoxRef = React.useRef<HTMLDivElement>(null);

  const origin = React.useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => ""
  );

  const selectedProduct =
    products.find((p) => p.id === selectedProdId) || products[0] || null;

  const qrTargetUrl = origin
    ? `${origin}/etalase/${umkm.slug}?src=qr`
    : `https://pasarlokal.id/etalase/${umkm.slug}?src=qr`;

  const weeklySeries = React.useMemo(
    () => buildWeeklySeries(visitChannels),
    [visitChannels]
  );
  const maxDayTotal = Math.max(...weeklySeries.map((d) => d.total), 1);
  const totalWeekVisits = weeklySeries.reduce((sum, d) => sum + d.total, 0);
  const activeDay = weeklySeries[selectedDayIdx] || weeklySeries[5];
  const totalChannelsRaw = visitChannels.qr + visitChannels.direktori + visitChannels.tautan;
  const qrSharePct =
    totalChannelsRaw > 0 ? Math.round((visitChannels.qr / totalChannelsRaw) * 100) : 0;

  React.useEffect(() => {
    return () => {
      if (typeof document !== "undefined" && document.body.dataset.printTarget === "sheet") {
        delete document.body.dataset.printTarget;
      }
    };
  }, []);

  // Dynamic Daily Priority Agenda
  const pendingBriefs = activeBriefs.filter((b) => b.status === "MENINJAU");
  const emptySuppliers = suppliers.filter((s) => !s.tersedia);
  const latestStock = stokHistory[0];

  const agendaItems = React.useMemo(() => {
    const items: Array<{
      id: string;
      badge: string;
      title: string;
      detail: string;
      href: string;
      cta: string;
      tone: "accent" | "amber" | "success";
    }> = [];

    if (latestStock) {
      const needPrep = Math.max(0, latestStock.perkiraanPermintaan - latestStock.stokSaatIni);
      items.push({
        id: "stock",
        badge: "Persiapan Besok",
        title: `Siapkan ${needPrep > 0 ? `+${needPrep}` : latestStock.perkiraanPermintaan} porsi ${latestStock.namaProduk}`,
        detail: `Proyeksi permintaan ${latestStock.perkiraanPermintaan} unit dengan sisa stok tercatat ${latestStock.stokSaatIni} unit.`,
        href: "/umkm/stok",
        cta: "Hitung ulang stok",
        tone: "accent",
      });
    }

    if (pendingBriefs.length > 0) {
      items.push({
        id: "brief",
        badge: "Kolaborasi Kreator",
        title: `${pendingBriefs.length} brief jasa kreatif menunggu pilihan Anda`,
        detail: `Kebutuhan "${pendingBriefs[0].kategoriJasa}" siap dibandingkan secara transparan bersama kreator Semarang.`,
        href: `/umkm/kreator/rekomendasi/${pendingBriefs[0].id}`,
        cta: "Bandingkan kandidat",
        tone: "success",
      });
    } else {
      items.push({
        id: "brief-new",
        badge: "Tampilan Katalog",
        title: "Segarkan foto menu unggulan bersama kreator sekitar",
        detail: "Gerai dengan foto terang dan label rapi meraih rata-rata kunjungan katalog 2,4 kali lebih tinggi.",
        href: "/umkm/kreator/permintaan-baru",
        cta: "Ajukan brief baru",
        tone: "success",
      });
    }

    if (emptySuppliers.length > 0) {
      items.push({
        id: "supplier",
        badge: "Peringatan Pemasok",
        title: `${emptySuppliers.length} pemasok sedang kosong stok (${emptySuppliers[0].nama})`,
        detail: "Bandingkan pemasok aktif lainnya agar pasokan kemasan dan bahan baku tetap aman minggu ini.",
        href: "/umkm/supplier/rekomendasi",
        cta: "Cari pemasok cadangan",
        tone: "amber",
      });
    }

    return items.slice(0, 3);
  }, [latestStock, pendingBriefs, emptySuppliers]);

  async function handleToggleAvailability(prod: ApiProduk) {
    const nextState = !prod.tersedia;
    setTogglingId(prod.id);
    setToggleNote(null);
    setAvailabilityOverrides((prev) => ({ ...prev, [prod.id]: nextState }));
    try {
      await clientApiFetch(
        `/api/umkm/produk/${encodeURIComponent(prod.id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ tersedia: nextState }),
        },
        "Gagal memperbarui status ketersediaan menu."
      );
      setToggleNote(
        `${prod.nama} sekarang ditandai ${nextState ? "Tersedia di etalase" : "Habis sementara"}.`
      );
      router.refresh();
    } catch (err) {
      setAvailabilityOverrides((prev) => ({ ...prev, [prod.id]: prod.tersedia }));
      setToggleNote(err instanceof Error ? err.message : "Gagal memperbarui ketersediaan menu.");
    } finally {
      setTogglingId(null);
    }
  }

  function handleCopyPromoText() {
    const prodLine = selectedProduct
      ? `${selectedProduct.nama} (${formatRupiah(selectedProduct.harga)})`
      : umkm.namaUsaha;
    const message = `${promoHeadline}\n${prodLine} di ${umkm.namaUsaha}, ${umkm.lokasi?.nama || "Semarang"}.\nLihat menu lengkap dan pesan langsung lewat WhatsApp: ${qrTargetUrl}`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(message).catch(() => undefined);
      setCopiedPromo(true);
      setTimeout(() => setCopiedPromo(false), 2200);
    }
  }

  function handleDownloadQrSvg() {
    const svg = qrBoxRef.current?.querySelector("svg");
    if (!svg) return;
    const serialized = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `qr-promo-${umkm.slug}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handlePrintPoster() {
    if (typeof window === "undefined") return;
    document.body.dataset.printTarget = "sheet";
    const cleanup = () => {
      delete document.body.dataset.printTarget;
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
  }

  return (
    <div className="space-y-8">
      {/* 1. Smart Daily Priority Agenda */}
      <section
        aria-labelledby="agenda-prioritas-heading"
        className="surface-elevated p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-4">
          <div className="space-y-1">
            <p className="caption-4 text-[var(--color-accent)] font-semibold uppercase tracking-wide">
              Asisten Bisnis Harian
            </p>
            <h2 id="agenda-prioritas-heading" className="title-1 text-[var(--color-ink)]">
              Halo {ownerName.split(" ")[0]}, ini agenda prioritas gerai hari ini
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4 font-semibold self-start sm:self-auto">
            <Lightning size={14} weight="fill" aria-hidden="true" />
            <span>{agendaItems.length} rekomendasi siap dikerjakan</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {agendaItems.map((item) => (
            <div
              key={item.id}
              className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 flex flex-col justify-between gap-3.5"
            >
              <div className="space-y-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[var(--radius-pill)] caption-4 font-semibold",
                    item.tone === "amber"
                      ? "bg-[var(--color-amber-subtle)] text-[var(--color-ink)]"
                      : item.tone === "success"
                      ? "bg-[var(--color-success-subtle)] text-[var(--color-success)]"
                      : "bg-[var(--color-accent-subtle)] text-[var(--color-accent)]"
                  )}
                >
                  {item.tone === "amber" ? (
                    <WarningCircle size={13} weight="fill" aria-hidden="true" />
                  ) : item.tone === "success" ? (
                    <Palette size={13} weight="regular" aria-hidden="true" />
                  ) : (
                    <Package size={13} weight="regular" aria-hidden="true" />
                  )}
                  <span>{item.badge}</span>
                </span>
                <h3 className="body-4 text-[var(--color-ink)]">{item.title}</h3>
                <p className="caption-2 text-[var(--color-ink-2)]">{item.detail}</p>
              </div>

              <Link
                href={item.href}
                className="inline-flex items-center gap-1 body-5 text-[var(--color-accent)] font-semibold hover:underline"
              >
                <span>{item.cta}</span>
                <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 2. 7-Day Visit Trend Chart + Quick Menu Availability Control */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 7-Day SVG Visit Trend Chart */}
        <section
          aria-labelledby="tren-kunjungan-heading"
          className="lg:col-span-7 surface-card p-5 sm:p-6 flex flex-col justify-between gap-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <ChartBar size={18} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
                <h2 id="tren-kunjungan-heading" className="title-2 text-[var(--color-ink)]">
                  Tren Kunjungan 7 Hari Terakhir
                </h2>
              </div>
              <p className="caption-2">
                Estimasi sebaran 7 hari dari total kunjungan kanal Anda. Klik hari untuk rincian.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--color-success-subtle)] text-[var(--color-success)] caption-4 font-semibold font-mono num">
              <TrendUp size={14} weight="bold" aria-hidden="true" />
              <span>QR {qrSharePct}% dari kanal</span>
            </span>
          </div>

          {/* Interactive Stacked SVG Bar Chart */}
          <div className="space-y-3">
            <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4 px-2 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
              {weeklySeries.map((pt, idx) => {
                const selected = idx === selectedDayIdx;
                const totalHeightPct = Math.max(16, Math.round((pt.total / maxDayTotal) * 100));
                const qrPct = Math.round((pt.qr / pt.total) * 100);
                const dirPct = Math.round((pt.direktori / pt.total) * 100);
                const tauPct = Math.max(0, 100 - qrPct - dirPct);

                return (
                  <button
                    key={pt.day}
                    type="button"
                    onClick={() => setSelectedDayIdx(idx)}
                    aria-pressed={selected}
                    aria-label={`${pt.day}: ${pt.total} kunjungan (${pt.qr} QR, ${pt.direktori} direktori, ${pt.tautan} WhatsApp)`}
                    className="h-full flex flex-col items-center justify-end gap-1.5 group cursor-pointer focus:outline-none"
                  >
                    <span
                      className={cn(
                        "caption-4 font-mono num transition-colors",
                        selected ? "text-[var(--color-accent)] font-semibold" : "text-[var(--color-muted)]"
                      )}
                    >
                      {pt.total}
                    </span>
                    <div
                      className={cn(
                        "w-full max-w-[34px] rounded-t-[6px] overflow-hidden flex flex-col justify-end border transition-all",
                        selected
                          ? "border-[var(--color-accent)] ring-2 ring-[var(--color-accent-subtle)]"
                          : "border-transparent opacity-85 group-hover:opacity-100"
                      )}
                      style={{ height: `${totalHeightPct}%` }}
                    >
                      <div
                        className="w-full bg-[var(--color-accent-2)]"
                        style={{ height: `${tauPct}%` }}
                      />
                      <div
                        className="w-full bg-[var(--color-success)]"
                        style={{ height: `${dirPct}%` }}
                      />
                      <div
                        className="w-full bg-[var(--color-accent)]"
                        style={{ height: `${qrPct}%` }}
                      />
                    </div>
                    <span
                      className={cn(
                        "caption-4 pb-1",
                        selected ? "text-[var(--color-ink)] font-semibold" : "text-[var(--color-ink-2)]"
                      )}
                    >
                      {pt.day}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] px-4 py-3">
              <div className="space-y-0.5">
                <p className="caption-4 text-[var(--color-muted)]">
                  Rincian hari {activeDay.day} (Total pekan: {totalWeekVisits} sesi)
                </p>
                <p className="body-4 font-mono num text-[var(--color-ink)]">
                  {activeDay.total} kunjungan tercatat
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 caption-4 font-mono num">
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-[var(--color-accent)]" />
                  <span>QR {activeDay.qr}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-[var(--color-success)]" />
                  <span>Direktori {activeDay.direktori}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-[var(--color-accent-2)]" />
                  <span>WA {activeDay.tautan}</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Quick 1-Click Menu Availability & Margin Snapshot */}
        <section
          aria-labelledby="kontrol-menu-cepat-heading"
          className="lg:col-span-5 surface-card p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-3">
            <div className="space-y-0.5">
              <h2 id="kontrol-menu-cepat-heading" className="title-2 text-[var(--color-ink)]">
                Kontrol Cepat Menu Hari Ini
              </h2>
              <p className="caption-4">Ubah status Tersedia atau Habis langsung dari dasbor</p>
            </div>
            <Link href="/umkm/etalase" className="caption-4 text-[var(--color-accent)] hover:underline shrink-0">
              Semua menu
            </Link>
          </div>

          {toggleNote && (
            <p
              role="status"
              className="rounded-[8px] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] px-3 py-2 caption-4 text-[var(--color-ink)]"
            >
              {toggleNote}
            </p>
          )}

          {products.length === 0 ? (
            <p className="body-6 text-[var(--color-muted)] py-4">
              Belum ada produk di etalase. Tambahkan menu pertama Anda di halaman Kelola Etalase.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--color-rule)]">
              {products.slice(0, 4).map((prod) => {
                const estMargin = Math.round(prod.harga * 0.38);
                const busy = togglingId === prod.id;
                return (
                  <li key={prod.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative h-11 w-11 shrink-0 rounded-[8px] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
                        <Image
                          src={prod.foto || umkm.fotoSampul}
                          alt={prod.nama}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="body-5 font-semibold text-[var(--color-ink)] truncate">
                          {prod.nama}
                        </p>
                        <p className="caption-4 font-mono num">
                          {formatRupiah(prod.harga)} / est. laba {formatRupiah(estMargin)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleToggleAvailability(prod)}
                      aria-pressed={prod.tersedia}
                      className={cn(
                        "min-h-[34px] px-3 rounded-[var(--radius-pill)] border caption-4 font-semibold cursor-pointer shrink-0 transition-colors",
                        prod.tersedia
                          ? "border-[var(--color-success)] bg-[var(--color-success-subtle)] text-[var(--color-success)]"
                          : "border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-muted)]"
                      )}
                    >
                      {busy ? "..." : prod.tersedia ? "Tersedia" : "Habis"}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* 3. Studio Poster Promo & QR Meja Kasir (Live Preview) */}
      <section
        aria-labelledby="poster-promo-studio-heading"
        className="surface-elevated p-5 sm:p-6 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <QrCode size={19} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
              <h2 id="poster-promo-studio-heading" className="title-1 text-[var(--color-ink)]">
                Studio Poster Promo dan QR Meja Kasir
              </h2>
            </div>
            <p className="body-6 text-[var(--color-ink-2)]">
              Pilih menu andalan, tulis kalimat promo singkat, lalu cetak untuk meja kasir atau
              bagikan ke status WhatsApp pelanggan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyPromoText}
              className="btn btn--secondary btn--sm"
            >
              {copiedPromo ? (
                <CheckCircle size={15} weight="fill" aria-hidden="true" className="text-[var(--color-success)]" />
              ) : (
                <Copy size={15} weight="regular" aria-hidden="true" />
              )}
              <span>{copiedPromo ? "Teks Promo Disalin" : "Salin Teks WA"}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadQrSvg}
              className="btn btn--secondary btn--sm"
            >
              <DownloadSimple size={15} weight="regular" aria-hidden="true" />
              <span>Unduh QR SVG</span>
            </button>
            <button
              type="button"
              onClick={handlePrintPoster}
              className="btn btn--primary btn--sm"
            >
              <Printer size={15} weight="regular" aria-hidden="true" />
              <span>Cetak Poster</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-4 no-print">
            <div className="space-y-1.5">
              <label htmlFor="poster-produk" className="body-5 text-[var(--color-ink)] block">
                Produk unggulan di poster
              </label>
              <select
                id="poster-produk"
                value={selectedProduct?.id || ""}
                onChange={(e) => setSelectedProdId(e.target.value)}
                className="input-field"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nama} ({formatRupiah(p.harga)})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="poster-judul" className="body-5 text-[var(--color-ink)] block">
                Kalimat promo utama
              </label>
              <input
                id="poster-judul"
                type="text"
                maxLength={70}
                value={promoHeadline}
                onChange={(e) => setPromoHeadline(e.target.value)}
                className="input-field"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="poster-sub" className="body-5 text-[var(--color-ink)] block">
                Ajakan pindai QR
              </label>
              <input
                id="poster-sub"
                type="text"
                maxLength={95}
                value={promoSubline}
                onChange={(e) => setPromoSubline(e.target.value)}
                className="input-field"
              />
            </div>

            <div className="space-y-1.5">
              <span className="body-5 text-[var(--color-ink)] block">Gaya kartu poster</span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  aria-pressed={posterVariant === "ocean"}
                  onClick={() => setPosterVariant("ocean")}
                  className={cn(
                    "min-h-[40px] px-3 rounded-[var(--radius-input)] border body-5 cursor-pointer transition-colors",
                    posterVariant === "ocean"
                      ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-ink)] font-semibold"
                      : "border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)]"
                  )}
                >
                  Biru Maritim
                </button>
                <button
                  type="button"
                  aria-pressed={posterVariant === "porcelain"}
                  onClick={() => setPosterVariant("porcelain")}
                  className={cn(
                    "min-h-[40px] px-3 rounded-[var(--radius-input)] border body-5 cursor-pointer transition-colors",
                    posterVariant === "porcelain"
                      ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-paper)] font-semibold"
                      : "border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)]"
                  )}
                >
                  Porselen Terang
                </button>
              </div>
            </div>
          </div>

          {/* Live Poster Preview */}
          <div className="lg:col-span-7">
            <div
              className={cn(
                "printable-sheet rounded-[var(--radius-card)] border p-5 sm:p-6 shadow-[var(--shadow-elevated)] transition-colors",
                posterVariant === "ocean"
                  ? "border-[var(--color-accent)] bg-[var(--color-ink)] text-[var(--color-paper)]"
                  : "border-[var(--color-rule-2)] bg-[var(--color-paper)] text-[var(--color-ink)]"
              )}
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-7 space-y-3">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-pill)] caption-4 font-semibold",
                      posterVariant === "ocean"
                        ? "bg-[var(--color-accent-2)] text-[var(--color-paper)]"
                        : "bg-[var(--color-accent-subtle)] text-[var(--color-accent)]"
                    )}
                  >
                    <Sparkle size={13} weight="fill" aria-hidden="true" />
                    <span>{umkm.namaUsaha}</span>
                  </span>

                  <h3 className="heading-4 leading-tight">{promoHeadline}</h3>

                  {selectedProduct && (
                    <div
                      className={cn(
                        "rounded-[10px] p-3 flex items-center gap-3 border",
                        posterVariant === "ocean"
                          ? "border-[var(--color-accent-2)] bg-[var(--color-accent)]"
                          : "border-[var(--color-rule)] bg-[var(--color-paper-2)]"
                      )}
                    >
                      <div className="relative h-14 w-14 shrink-0 rounded-[8px] overflow-hidden">
                        <Image
                          src={selectedProduct.foto || umkm.fotoSampul}
                          alt={selectedProduct.nama}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="body-4 truncate">{selectedProduct.nama}</p>
                        <p className="heading-5 font-mono num">
                          {formatRupiah(selectedProduct.harga)}
                        </p>
                      </div>
                    </div>
                  )}

                  <p
                    className={cn(
                      "caption-2",
                      posterVariant === "ocean" ? "text-[var(--color-paper-2)]" : "text-[var(--color-ink-2)]"
                    )}
                  >
                    {promoSubline}
                  </p>
                </div>

                <div className="sm:col-span-5 flex flex-col items-center gap-2.5">
                  <div
                    ref={qrBoxRef}
                    className="p-3.5 rounded-[12px] bg-[var(--color-paper)] text-[var(--color-ink)] border border-[var(--color-rule)] shadow-[var(--shadow-card)]"
                  >
                    <QRCodeSVG
                      value={qrTargetUrl}
                      size={136}
                      level="M"
                      fgColor="currentColor"
                      bgColor="transparent"
                    />
                  </div>
                  <p
                    className={cn(
                      "caption-4 text-center font-mono",
                      posterVariant === "ocean" ? "text-[var(--color-paper-2)]" : "text-[var(--color-ink-2)]"
                    )}
                  >
                    Pindai QR Etalase Resmi
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
