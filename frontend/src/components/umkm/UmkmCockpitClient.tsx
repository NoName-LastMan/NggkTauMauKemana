"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowUpRight,
  CheckCircle,
  ClockCounterClockwise,
  Copy,
  DownloadSimple,
  Lightning,
  Package,
  Palette,
  Printer,
  QrCode,
  SlidersHorizontal,
  Storefront,
  TrendUp,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  BentoCard,
  SmoothSplineAreaChart,
} from "@/components/ui/BentoDashboardWidgets";
import { Button } from "@/components/ui/Button";
import { clientApiFetch } from "@/lib/client-api";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";
import type {
  ApiEstimasiStok,
  ApiLogKeputusan,
  ApiPermintaanJasa,
  ApiProduk,
  ApiSupplier,
  ApiUmkm,
} from "@/lib/api-client";

const emptySubscribe = () => () => {};

export type UmkmCockpitTab = "prioritas" | "menu" | "kolaborasi" | "poster";

interface UmkmCockpitProps {
  ownerName: string;
  umkm: ApiUmkm;
  products: ApiProduk[];
  suppliers: ApiSupplier[];
  activeBriefs: ApiPermintaanJasa[];
  stokHistory: ApiEstimasiStok[];
  visitChannels: { qr: number; direktori: number; tautan: number };
  recentLogs: ApiLogKeputusan[];
  initialTab?: UmkmCockpitTab;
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
  recentLogs,
  initialTab = "prioritas",
}: UmkmCockpitProps) {
  const router = useRouter();
  const prefersReduced = Boolean(useReducedMotion());
  const [activeTab, setActiveTab] = React.useState<UmkmCockpitTab>(initialTab);
  const [prevInitialTab, setPrevInitialTab] = React.useState<UmkmCockpitTab>(initialTab);
  if (prevInitialTab !== initialTab) {
    setPrevInitialTab(initialTab);
    setActiveTab(initialTab);
  }
  const [availabilityOverrides, setAvailabilityOverrides] = React.useState<
    Record<string, boolean>
  >({});
  const [togglingId, setTogglingId] = React.useState<string | null>(null);
  const [toggleNote, setToggleNote] = React.useState<string | null>(null);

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
  const splineData = React.useMemo(
    () =>
      weeklySeries.map((d) => ({
        label: d.day,
        primary: d.qr + d.direktori,
        secondary: d.tautan,
        extra: `Total ${d.total} sesi`,
      })),
    [weeklySeries]
  );

  React.useEffect(() => {
    return () => {
      if (typeof document !== "undefined" && document.body.dataset.printTarget === "sheet") {
        delete document.body.dataset.printTarget;
      }
    };
  }, []);

  const totalChannelLogs = visitChannels.qr + visitChannels.direktori + visitChannels.tautan;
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

  const tabs: Array<{
    id: UmkmCockpitTab;
    label: string;
    badge?: number;
    icon: React.ElementType;
  }> = [
    { id: "prioritas", label: "Prioritas & Tren", icon: TrendUp },
    { id: "menu", label: "Stok Menu Cepat", badge: products.length, icon: Storefront },
    { id: "kolaborasi", label: "Kolaborasi & SAW", badge: activeBriefs.length, icon: Palette },
    { id: "poster", label: "Poster Promo & QR", icon: QrCode },
  ];

  return (
    <div className="space-y-5">
      {/* Recessed Tab Switcher with GPU layoutId Pill */}
      <div className="scroll-tabs-row">
        <div
          role="tablist"
          aria-label="Fokus harian kokpit UMKM"
          className="inline-flex min-w-full sm:min-w-0 items-center gap-1 p-1.5 rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-2)]"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap transition-colors",
                  active
                    ? "text-[var(--color-accent-ink)]"
                    : "text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : "umkm-cockpit-tab"}
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-[var(--color-accent)] shadow-[var(--shadow-btn-primary)]"
                  />
                )}
                <Icon size={16} weight={active ? "fill" : "duotone"} className="relative z-10" aria-hidden="true" />
                <span className="relative z-10">{tab.label}</span>
                {typeof tab.badge === "number" && (
                  <span
                    className={cn(
                      "relative z-10 px-1.5 py-0.5 rounded-full font-mono text-[11px] font-bold num",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[var(--color-paper-elevated)] text-[var(--color-ink-2)] border border-[var(--color-rule)]"
                    )}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Focused Tab Panel Content */}
      <AnimatePresence mode="wait" initial={false}>
        {activeTab === "prioritas" && (
          <motion.div
            key="prioritas"
            initial={prefersReduced ? false : { opacity: 0.92, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0.92, y: -4 }}
            transition={{ duration: prefersReduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            {/* Smart Daily Priority Agenda */}
            <BentoCard
              as="section"
              aria-labelledby="agenda-prioritas-heading"
              className="p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-4">
                <div className="space-y-1">
                  <p className="caption-4 text-[var(--color-craft)] font-semibold">
                    Prioritas Harian Otomatis
                  </p>
                  <h2 id="agenda-prioritas-heading" className="title-1 text-[var(--color-ink)]">
                    Halo {ownerName.split(" ")[0]}, ini fokus utama gerai hari ini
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
                    className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 sm:p-5 flex flex-col justify-between gap-3.5"
                  >
                    <div className="space-y-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[var(--radius-pill)] caption-4 font-semibold",
                          item.tone === "amber"
                            ? "bg-[var(--color-amber-subtle)] text-[var(--color-amber)]"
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
                      className="inline-flex items-center gap-1 body-5 text-[var(--color-accent)] font-semibold hover:underline no-underline"
                    >
                      <span>{item.cta}</span>
                      <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
                    </Link>
                  </div>
                ))}
              </div>
            </BentoCard>

            {/* Chart + Visit Channels */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7">
                <SmoothSplineAreaChart
                  title="Aktivitas Kunjungan & Interaksi Pelanggan"
                  subtitle="Gelombang pindai QR & direktori dibanding klik WhatsApp selama 7 hari terakhir."
                  primaryLabel="QR & Direktori"
                  secondaryLabel="Klik WhatsApp"
                  data={splineData}
                />
              </div>

              <BentoCard
                as="section"
                aria-labelledby="umkm-kanal-heading"
                className="lg:col-span-5 p-5 sm:p-6 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-3">
                    <div className="flex items-center gap-2">
                      <QrCode size={18} weight="duotone" aria-hidden="true" className="text-[var(--color-accent)]" />
                      <h2 id="umkm-kanal-heading" className="title-2 text-[var(--color-ink)]">
                        Sumber Kunjungan Toko
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("poster")}
                      className="caption-4 font-semibold text-[var(--color-accent)] hover:underline cursor-pointer"
                    >
                      Buat Poster QR →
                    </button>
                  </div>

                  {totalChannelLogs === 0 ? (
                    <p className="body-6 text-[var(--color-muted)]">
                      Belum ada kunjungan terklasifikasi. Tempel Poster QR Meja Kasir atau bagikan
                      tautan etalase ke WhatsApp untuk mulai memantau asal pembeli.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {[
                        { key: "qr", label: "QR Meja Kasir & Kemasan", count: visitChannels.qr },
                        { key: "direktori", label: "Direktori Etalase Publik", count: visitChannels.direktori },
                        { key: "tautan", label: "Tautan WhatsApp & Medsos", count: visitChannels.tautan },
                      ].map((ch) => {
                        const pct = Math.round((ch.count / totalChannelLogs) * 100);
                        return (
                          <div
                            key={ch.key}
                            className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3.5 space-y-2"
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="caption-4 text-[var(--color-ink)]">{ch.label}</span>
                              <span className="body-4 font-mono num text-[var(--color-ink)]">
                                {pct}% ({ch.count})
                              </span>
                            </div>
                            <div className="h-2 w-full rounded-full bg-[var(--color-paper-3)] overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${Math.max(4, pct)}%`,
                                  background: "var(--grad-attitude-3)",
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <Link
                  href="/umkm/etalase"
                  className="btn btn--secondary btn--sm w-full justify-center no-underline"
                >
                  Atur Paket Tema &amp; Profil Toko
                </Link>
              </BentoCard>
            </div>
          </motion.div>
        )}

        {activeTab === "menu" && (
          <motion.div
            key="menu"
            initial={prefersReduced ? false : { opacity: 0.92, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0.92, y: -4 }}
            transition={{ duration: prefersReduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <BentoCard
              as="section"
              aria-labelledby="kontrol-menu-cepat-heading"
              className="p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-3">
                <div className="space-y-0.5">
                  <h2 id="kontrol-menu-cepat-heading" className="title-1 text-[var(--color-ink)]">
                    Kontrol Cepat Ketersediaan Menu ({products.length})
                  </h2>
                  <p className="caption-2">
                    Tandai produk Tersedia atau Habis sementara dalam 1 klik langsung dari dasbor.
                  </p>
                </div>
                <Link href="/umkm/etalase" className="btn btn--primary btn--sm no-underline shrink-0">
                  Kelola Menu &amp; 10 Tema Toko
                </Link>
              </div>

              {toggleNote && (
                <p
                  role="status"
                  className="rounded-xl border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] px-3.5 py-2.5 caption-4 text-[var(--color-ink)] font-medium"
                >
                  {toggleNote}
                </p>
              )}

              {products.length === 0 ? (
                <div className="py-8 text-center space-y-3">
                  <p className="body-5 text-[var(--color-muted)]">
                    Belum ada produk di etalase. Tambahkan menu pertama Anda di halaman Kelola
                    Etalase.
                  </p>
                  <Button href="/umkm/etalase" variant="primary" size="sm">
                    Tambah Produk Pertama
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {products.map((prod) => {
                    const estMargin = Math.round(prod.harga * 0.38);
                    const busy = togglingId === prod.id;
                    const src = prod.foto || umkm.fotoSampul;
                    return (
                      <div
                        key={prod.id}
                        className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)]/65 p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative h-12 w-12 shrink-0 rounded-xl overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
                            <Image
                              src={src}
                              alt={prod.nama}
                              fill
                              unoptimized={src.startsWith("/uploads/")}
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="body-4 font-semibold text-[var(--color-ink)] truncate">
                              {prod.nama}
                            </p>
                            <p className="caption-4 font-mono num">
                              {formatRupiah(prod.harga)} · est. laba {formatRupiah(estMargin)}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleToggleAvailability(prod)}
                          aria-pressed={prod.tersedia}
                          className={cn(
                            "min-h-[36px] px-3.5 rounded-[var(--radius-pill)] border caption-4 font-semibold cursor-pointer shrink-0 transition-colors",
                            prod.tersedia
                              ? "border-[var(--color-success)] bg-[var(--color-success-subtle)] text-[var(--color-success)]"
                              : "border-[var(--color-rule)] bg-[var(--color-paper-elevated)] text-[var(--color-muted)]"
                          )}
                        >
                          {busy ? "..." : prod.tersedia ? "Tersedia" : "Habis"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </BentoCard>
          </motion.div>
        )}

        {activeTab === "kolaborasi" && (
          <motion.div
            key="kolaborasi"
            initial={prefersReduced ? false : { opacity: 0.92, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0.92, y: -4 }}
            transition={{ duration: prefersReduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            <BentoCard as="section" className="lg:col-span-7 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-3">
                <h2 className="title-2 text-[var(--color-ink)]">
                  Permintaan Jasa Kreator Aktif ({activeBriefs.length})
                </h2>
                <div className="flex items-center gap-3">
                  <Link
                    href="/kreator-lokal?smart=1"
                    className="caption-4 font-semibold text-[var(--color-ink-2)] hover:text-[var(--color-accent)] no-underline"
                  >
                    Galeri Kreator
                  </Link>
                  <Link
                    href="/umkm/kreator/permintaan-baru"
                    className="btn btn--primary btn--sm no-underline"
                  >
                    Buat Brief Baru
                  </Link>
                </div>
              </div>

              {activeBriefs.length === 0 ? (
                <p className="body-6 text-[var(--color-muted)] py-4">
                  Belum ada permintaan jasa kreator. Ajukan kebutuhan desain logo, foto produk,
                  atau konten promosi untuk mendapatkan rekomendasi SAW.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--color-rule)]">
                  {activeBriefs.map((req) => (
                    <li
                      key={req.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="body-4 text-[var(--color-ink)]">{req.kategoriJasa}</span>
                          <span className="px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4 font-semibold">
                            {req.status}
                          </span>
                        </div>
                        <p className="body-6 text-[var(--color-ink-2)] line-clamp-1">
                          {req.deskripsi}
                        </p>
                        {req.kreatorTerpilih && (
                          <p className="caption-4 text-[var(--color-accent)]">
                            Dipilih: {req.kreatorTerpilih.namaStudio}
                          </p>
                        )}
                      </div>

                      <Link
                        href={`/umkm/kreator/rekomendasi/${req.id}`}
                        className="btn btn--secondary btn--sm shrink-0 no-underline"
                      >
                        <span>Buka Hasil SAW</span>
                        <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </BentoCard>

            <BentoCard as="section" className="lg:col-span-5 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-3">
                <h2 className="title-2 text-[var(--color-ink)]">Keputusan SAW Terbaru</h2>
                <Link
                  href="/umkm/riwayat"
                  className="body-5 text-[var(--color-accent)] hover:underline no-underline"
                >
                  Semua riwayat
                </Link>
              </div>

              {recentLogs.length === 0 ? (
                <p className="body-6 text-[var(--color-muted)] py-4">
                  Belum ada keputusan yang ditetapkan.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--color-rule)]">
                  {recentLogs.map((log) => (
                    <li key={log.id} className="py-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="caption-4 px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-paper-2)] border border-[var(--color-rule)]">
                          {log.jenis === "KREATOR" ? "Bursa Kreator" : "Pemasok"}
                        </span>
                        <time className="caption-4 num">
                          {new Date(log.waktu).toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </time>
                      </div>
                      <p className="body-4 text-[var(--color-ink)]">{log.pilihanAkhir}</p>
                      <p className="caption-4">
                        {log.berbedaDariSaran
                          ? `Penyesuaian dari saran teratas (${log.rekomendasiSistem})`
                          : "Selaras rekomendasi teratas SAW"}
                      </p>
                    </li>
                  ))}
                </ul>
              )}

              <div className="pt-3 border-t border-[var(--color-rule)] grid grid-cols-2 gap-2.5">
                <Button href="/umkm/supplier/rekomendasi" variant="secondary" size="sm">
                  <SlidersHorizontal size={15} weight="regular" aria-hidden="true" />
                  <span>Bandingkan Pemasok</span>
                </Button>
                <Button href="/umkm/stok" variant="secondary" size="sm">
                  <ClockCounterClockwise size={15} weight="regular" aria-hidden="true" />
                  <span>Prediksi Stok</span>
                </Button>
              </div>
            </BentoCard>
          </motion.div>
        )}

        {activeTab === "poster" && (
          <motion.div
            key="poster"
            initial={prefersReduced ? false : { opacity: 0.92, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0.92, y: -4 }}
            transition={{ duration: prefersReduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <BentoCard
              as="section"
              aria-labelledby="poster-promo-studio-heading"
              className="p-5 sm:p-6 space-y-6"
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
                    Pilih menu andalan, tulis kalimat promo singkat, lalu cetak untuk meja kasir
                    atau bagikan ke status WhatsApp pelanggan.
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
                            ? "border-[var(--color-accent)] bg-attitude-pill text-[var(--color-ink)] font-semibold"
                            : "border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)]"
                        )}
                      >
                        Porselen Terang
                      </button>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <div
                    className={cn(
                      "printable-sheet rounded-[var(--radius-card)] border p-5 sm:p-6 transition-colors",
                      posterVariant === "ocean"
                        ? "border-[var(--halo-stage-border)] bg-attitude-hero text-[var(--color-accent-ink)]"
                        : "border-[var(--poster-porcelain-border)] bg-[var(--poster-porcelain-bg)] text-[var(--poster-porcelain-ink)]"
                    )}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                      <div className="sm:col-span-7 space-y-3">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-pill)] text-xs font-bold",
                            posterVariant === "ocean"
                              ? "halo-pill-ctrl text-[var(--att-rose)]"
                              : "bg-[var(--color-accent-subtle)] text-[var(--color-accent)]"
                          )}
                        >
                          <QrCode size={13} weight="fill" aria-hidden="true" />
                          <span>{umkm.namaUsaha}</span>
                        </span>

                        <h3
                          className={cn(
                            "heading-4 leading-tight",
                            posterVariant === "ocean"
                              ? "text-[var(--color-accent-ink)]"
                              : "text-[var(--poster-porcelain-ink)]"
                          )}
                        >
                          {promoHeadline}
                        </h3>

                        {selectedProduct && (
                          <div
                            className={cn(
                              "rounded-[10px] p-3 flex items-center gap-3 border",
                              posterVariant === "ocean"
                                ? "border-[var(--halo-pill-border)] bg-[var(--att-midnight)] text-[var(--color-accent-ink)]"
                                : "border-[var(--store-blush-border)] bg-[var(--print-paper-tint)] text-[var(--poster-porcelain-ink)]"
                            )}
                          >
                            <div className="relative h-14 w-14 shrink-0 rounded-[8px] overflow-hidden">
                              <Image
                                src={selectedProduct.foto || umkm.fotoSampul}
                                alt={selectedProduct.nama}
                                fill
                                unoptimized={(selectedProduct.foto || umkm.fotoSampul).startsWith("/uploads/")}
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
                            "text-sm leading-snug",
                            posterVariant === "ocean"
                              ? "text-[var(--color-on-navy-muted)]"
                              : "text-[var(--poster-porcelain-muted)]"
                          )}
                        >
                          {promoSubline}
                        </p>
                      </div>

                      <div className="sm:col-span-5 flex flex-col items-center gap-2.5">
                        <div
                          ref={qrBoxRef}
                          className="p-3.5 rounded-[12px] bg-[var(--print-paper-tint)] text-[var(--poster-porcelain-ink)] border border-[var(--poster-porcelain-border)] shadow-[var(--shadow-card)]"
                        >
                          <QRCodeSVG
                            value={qrTargetUrl}
                            size={136}
                            level="M"
                            fgColor="#00033D"
                            bgColor="#FFFFFF"
                          />
                        </div>
                        <p
                          className={cn(
                            "text-xs text-center font-mono font-semibold",
                            posterVariant === "ocean"
                              ? "text-[var(--color-on-navy-muted)]"
                              : "text-[var(--poster-porcelain-muted)]"
                          )}
                        >
                          Pindai QR Etalase Resmi
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </BentoCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
