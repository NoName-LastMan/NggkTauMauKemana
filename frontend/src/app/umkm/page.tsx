import { Suspense } from "react";
import Link from "next/link";
import {
  Storefront,
  Palette,
  Package,
  ClockCounterClockwise,
  CheckCircle,
  Clock,
  ArrowUpRight,
  Eye,
  Sparkle,
  QrCode,
} from "@phosphor-icons/react/dist/ssr";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import {
  getUmkmDashboard,
  getUmkmProduk,
  getUmkmStok,
  getUmkmSuppliers,
  type ApiUmkmDashboard,
} from "@/lib/api-client";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { SkeletonRows } from "@/components/ui/StateViews";
import { UmkmCockpitClient } from "@/components/umkm/UmkmCockpitClient";

async function UmkmDashboardContent() {
  const { session, umkm } = await requireUmkmWorkspace();
  const token = (await getAuthToken()) || "";
  const [dashData, products, suppliers, stokHistory] = await Promise.all([
    getUmkmDashboard(token).catch(
      (): ApiUmkmDashboard => ({
        productCount: 0,
        supplierCount: 0,
        decisionCount: 0,
        visitChannels: { qr: 0, direktori: 0, tautan: 0 },
        activeBriefs: [],
        recentLogs: [],
      })
    ),
    getUmkmProduk(token).catch(() => umkm.produk || []),
    getUmkmSuppliers(token).catch(() => []),
    getUmkmStok(token).catch(() => []),
  ]);

  const produkCount = dashData.productCount || 0;
  const permintaanList = dashData.activeBriefs || [];
  const supplierCount = dashData.supplierCount || 0;
  const recentLogs = dashData.recentLogs || [];
  const decisionCount = dashData.decisionCount ?? recentLogs.length;
  const visitChannels = dashData.visitChannels || { qr: 0, direktori: 0, tautan: 0 };
  const totalChannelLogs = visitChannels.qr + visitChannels.direktori + visitChannels.tautan;

  const readinessSteps = [
    { label: "Etalase terverifikasi", done: umkm.statusVerifikasi === "TERVERIFIKASI", href: "/umkm/etalase" },
    { label: "Katalog produk terisi", done: produkCount > 0, href: "/umkm/etalase" },
    { label: "Data supplier tercatat", done: supplierCount > 0, href: "/umkm/supplier" },
    { label: "Keputusan SAW tersimpan", done: decisionCount > 0, href: "/umkm/kreator/permintaan-baru" },
  ];
  const doneCount = readinessSteps.filter((s) => s.done).length;
  const readinessPct = Math.round((doneCount / readinessSteps.length) * 100);

  return (
    <AppShell user={session}>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--color-rule)] pb-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="heading-2 text-[var(--color-ink)]">{umkm.namaUsaha}</h1>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-pill)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] caption-4">
                {umkm.statusVerifikasi === "TERVERIFIKASI" ? (
                  <>
                    <CheckCircle size={14} weight="fill" className="text-[var(--color-accent)]" />
                    <span className="text-[var(--color-accent)]">Etalase Publik Aktif</span>
                  </>
                ) : (
                  <>
                    <Clock size={14} weight="regular" className="text-[var(--color-amber)]" />
                    <span>Menunggu Verifikasi Kurator</span>
                  </>
                )}
              </span>
            </div>
            <p className="body-6 text-[var(--color-ink-2)]">
              {umkm.kategori?.nama || "UMKM Lokal"} / {umkm.lokasi?.nama || "Wilayah Lokal"} / Buka{" "}
              {umkm.jamBuka}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {umkm.statusVerifikasi === "TERVERIFIKASI" && (
              <Button href={`/etalase/${umkm.slug}`} variant="secondary" size="md">
                <Eye size={18} weight="regular" aria-hidden="true" />
                <span>Pratinjau Etalase Publik</span>
              </Button>
            )}
            <Button href="/umkm/kreator/permintaan-baru" variant="primary" size="md">
              <Palette size={18} weight="regular" aria-hidden="true" />
              <span>Cari Fotografer &amp; Desainer</span>
            </Button>
          </div>
        </div>

        {/* Daily Business Cockpit: Agenda, 7-Day Visit Chart, Quick Menu Toggle & Promo Poster Studio */}
        <UmkmCockpitClient
          ownerName={session.nama}
          umkm={umkm}
          products={products}
          suppliers={suppliers}
          activeBriefs={permintaanList}
          stokHistory={stokHistory}
          visitChannels={visitChannels}
        />

        {/* Storefront Digital Readiness Meter */}
        <section
          aria-label="Indikator kesiapan digital usaha"
          className="surface-elevated p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkle size={18} weight="fill" aria-hidden="true" className="text-[var(--color-accent)]" />
              <h2 className="title-3 text-[var(--color-ink)]">Kesiapan Digital Usaha</h2>
            </div>
            <span className="font-mono text-[var(--text-sm)] font-semibold text-[var(--color-accent)] num">
              {doneCount}/{readinessSteps.length} langkah ({readinessPct}%)
            </span>
          </div>

          <div className="h-2.5 w-full rounded-full bg-[var(--color-paper-2)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--color-accent)] transition-opacity duration-300"
              style={{ width: `${readinessPct}%` }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {readinessSteps.map((step) => (
              <Link
                key={step.label}
                href={step.href}
                className="p-2.5 rounded-[8px] border border-[var(--color-rule)] bg-[var(--color-paper)] hover:border-[var(--color-rule-2)] flex items-center gap-2 no-underline transition-colors"
              >
                <CheckCircle
                  size={16}
                  weight={step.done ? "fill" : "regular"}
                  aria-hidden="true"
                  className={step.done ? "text-[var(--color-accent)] shrink-0" : "text-[var(--color-muted)] shrink-0"}
                />
                <span className={step.done ? "caption-4 text-[var(--color-ink)]" : "caption-4"}>
                  {step.label}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Executive Operational Metrics */}
        <section aria-label="Ringkasan operasional UMKM" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="surface-card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <p className="caption-4">Produk di Etalase</p>
              <Storefront size={18} weight="regular" className="text-[var(--color-accent)]" aria-hidden="true" />
            </div>
            <p className="heading-3 font-mono num text-[var(--color-ink)]">{produkCount}</p>
            <Link href="/umkm/etalase" className="caption-4 text-[var(--color-accent)] hover:underline inline-block">
              Kelola produk dan QR
            </Link>
          </div>

          <div className="surface-card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <p className="caption-4">Kunjungan Etalase</p>
              <Eye size={18} weight="regular" className="text-[var(--color-accent)]" aria-hidden="true" />
            </div>
            <p className="heading-3 font-mono num text-[var(--color-ink)]">
              {(umkm.jumlahKunjungan || 0).toLocaleString("id-ID")}
            </p>
            <Link href="/umkm/etalase" className="caption-4 text-[var(--color-accent)] hover:underline inline-block">
              Bagikan tautan publik
            </Link>
          </div>

          <div className="surface-card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <p className="caption-4">Pilihan Pemasok</p>
              <Package size={18} weight="regular" className="text-[var(--color-accent)]" aria-hidden="true" />
            </div>
            <p className="heading-3 font-mono num text-[var(--color-ink)]">{supplierCount}</p>
            <Link href="/umkm/supplier/rekomendasi" className="caption-4 text-[var(--color-accent)] hover:underline inline-block">
              Bandingkan pemasok
            </Link>
          </div>

          <div className="surface-card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <p className="caption-4">Keputusan Tersimpan</p>
              <ClockCounterClockwise size={18} weight="regular" className="text-[var(--color-accent)]" aria-hidden="true" />
            </div>
            <p className="heading-3 font-mono num text-[var(--color-ink)]">{decisionCount}</p>
            <Link href="/umkm/riwayat" className="caption-4 text-[var(--color-accent)] hover:underline inline-block">
              Buka riwayat lengkap
            </Link>
          </div>
        </section>

        {/* Storefront Visit Channel Analytics (QR vs Direktori vs Tautan WA) */}
        <section
          aria-labelledby="umkm-kanal-heading"
          className="surface-card p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <QrCode size={18} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
              <h2 id="umkm-kanal-heading" className="title-2 text-[var(--color-ink)]">
                Sumber Kunjungan Etalase Anda
              </h2>
            </div>
            <Link
              href="/umkm/etalase"
              className="caption-4 text-[var(--color-accent)] hover:underline"
            >
              Cetak Poster QR Meja Kasir
            </Link>
          </div>

          {totalChannelLogs === 0 ? (
            <p className="body-6 text-[var(--color-muted)]">
              Belum ada kunjungan terklasifikasi. Tempel Poster QR Meja Kasir atau bagikan tautan
              etalase ke WhatsApp untuk mulai memantau asal pembeli.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { key: "qr", label: "QR Meja Kasir & Kemasan", count: visitChannels.qr },
                { key: "direktori", label: "Direktori Etalase Publik", count: visitChannels.direktori },
                { key: "tautan", label: "Tautan WhatsApp & Medsos", count: visitChannels.tautan },
              ].map((ch) => {
                const pct = Math.round((ch.count / totalChannelLogs) * 100);
                return (
                  <div
                    key={ch.key}
                    className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-2"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="caption-4 text-[var(--color-ink)]">{ch.label}</span>
                      <span className="body-4 font-mono num text-[var(--color-ink)]">{pct}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[var(--color-paper)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--color-accent)]"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                    <p className="caption-4 num">{ch.count} sesi tercatat</p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Active Creator Requests & Latest Decisions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 surface-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-3">
              <h2 className="title-2 text-[var(--color-ink)]">Permintaan Jasa Kreator Aktif</h2>
              <Link
                href="/umkm/kreator/permintaan-baru"
                className="body-5 text-[var(--color-accent)] hover:underline"
              >
                Buat baru
              </Link>
            </div>

            {permintaanList.length === 0 ? (
              <p className="body-6 text-[var(--color-muted)] py-4">
                Belum ada permintaan jasa kreator. Ajukan kebutuhan desain logo, foto produk, atau
                konten promosi untuk mendapatkan rekomendasi SAW.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--color-rule)]">
                {permintaanList.map((req) => (
                  <li key={req.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="body-4 text-[var(--color-ink)]">{req.kategoriJasa}</span>
                        <span className="px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] caption-4">
                          {req.status}
                        </span>
                      </div>
                      <p className="body-6 text-[var(--color-ink-2)] line-clamp-1">{req.deskripsi}</p>
                      {req.kreatorTerpilih && (
                        <p className="caption-4 text-[var(--color-accent)]">
                          Dipilih: {req.kreatorTerpilih.namaStudio}
                        </p>
                      )}
                    </div>

                    <Link
                      href={`/umkm/kreator/rekomendasi/${req.id}`}
                      className="btn btn--secondary btn--sm shrink-0"
                    >
                      <span>Buka Hasil SAW</span>
                      <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="lg:col-span-5 surface-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-3">
              <h2 className="title-2 text-[var(--color-ink)]">Keputusan Terbaru</h2>
              <Link href="/umkm/riwayat" className="body-5 text-[var(--color-accent)] hover:underline">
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
                      <span className="caption-4 px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-paper-2)]">
                        {log.jenis === "KREATOR" ? "Bursa Kreator" : "Supplier"}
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

            <div className="pt-3 border-t border-[var(--color-rule)] grid grid-cols-2 gap-2">
              <Button href="/umkm/supplier" variant="secondary" size="sm">
                <Package size={16} weight="regular" aria-hidden="true" />
                <span>Supplier</span>
              </Button>
              <Button href="/umkm/stok" variant="secondary" size="sm">
                <ClockCounterClockwise size={16} weight="regular" aria-hidden="true" />
                <span>Simulasi Stok</span>
              </Button>
            </div>
          </section>
        </div>

        {/* Quick QR Studio Banner */}
        <section className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Storefront size={22} weight="regular" aria-hidden="true" className="text-[var(--color-accent)] shrink-0 mt-0.5" />
            <div>
              <h2 className="title-3 text-[var(--color-ink)]">Bagikan Etalase Lewat QR Code Gerai</h2>
              <p className="body-6 text-[var(--color-ink-2)]">
                Unduh gambar QR Code untuk ditempel di meja kasir atau kemasan agar pembeli mudah
                menemukan katalog Anda.
              </p>
            </div>
          </div>
          <Button href="/umkm/etalase" variant="secondary" size="md">
            Buka Studio QR Code
          </Button>
        </section>
      </div>
    </AppShell>
  );
}

export default function UmkmHomePage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={5} />
        </div>
      }
    >
      <UmkmDashboardContent />
    </Suspense>
  );
}
