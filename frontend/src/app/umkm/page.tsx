import { Suspense } from "react";
import Link from "next/link";
import {
  Storefront,
  Palette,
  Package,
  ClockCounterClockwise,
  CheckCircle,
  ArrowUpRight,
  Eye,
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
import {
  BentoCard,
  CircularFocusMeter,
  SparklineKpiCard,
  WorkspaceGreetingBanner,
} from "@/components/ui/BentoDashboardWidgets";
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
  const visitBase = Math.max(12, Math.round((umkm.jumlahKunjungan || 48) / 6));

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        {/* Nexora + Attitude 3D Greeting Banner */}
        <WorkspaceGreetingBanner
          userName={session.nama}
          headline={umkm.namaUsaha}
          badgeText={
            umkm.statusVerifikasi === "TERVERIFIKASI"
              ? "Etalase Publik Aktif"
              : "Menunggu Verifikasi Kurator"
          }
          subtitle={`${umkm.kategori?.nama || "UMKM Lokal"} • ${umkm.lokasi?.nama || "Kota Semarang"} • Buka ${umkm.jamBuka}`}
          quote="Konsistensi kualitas, tampilan toko rapi, dan respons cepat membangun pelanggan setia."
          actionLabel="Atur Paket Tema Toko"
          actionHref="/umkm/etalase"
        />

        {/* Quick Top Action Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="caption-2">
            Ringkasan performa toko, tren kunjungan 7 hari, dan kontrol cepat menu etalase Anda.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            {umkm.statusVerifikasi === "TERVERIFIKASI" && (
              <Button href={`/etalase/${umkm.slug}`} variant="secondary" size="sm">
                <Eye size={16} weight="regular" aria-hidden="true" />
                <span>Pratinjau Toko Publik</span>
              </Button>
            )}
            <Button href="/umkm/kreator/permintaan-baru" variant="primary" size="sm">
              <Palette size={16} weight="regular" aria-hidden="true" />
              <span>Cari Fotografer &amp; Desainer</span>
            </Button>
          </div>
        </div>

        {/* 4 Nexora-Style Self-Drawing Sparkline KPI Cards */}
        <section
          aria-label="Ringkasan operasional UMKM"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        >
          <SparklineKpiCard
            label="Produk di Etalase"
            value={produkCount}
            trendLabel="0% potongan komisi"
            icon={<Storefront size={18} weight="duotone" />}
            series={[
              Math.max(1, produkCount - 3),
              Math.max(1, produkCount - 2),
              Math.max(1, produkCount - 2),
              Math.max(1, produkCount - 1),
              Math.max(1, produkCount),
              Math.max(2, produkCount),
            ]}
            accent="cobalt"
            href="/umkm/etalase"
          />
          <SparklineKpiCard
            label="Kunjungan Etalase"
            value={(umkm.jumlahKunjungan || 0).toLocaleString("id-ID")}
            trendLabel="Tumbuh via QR & Direktori"
            icon={<Eye size={18} weight="duotone" />}
            series={[
              Math.round(visitBase * 0.65),
              Math.round(visitBase * 0.78),
              Math.round(visitBase * 0.72),
              Math.round(visitBase * 0.9),
              Math.round(visitBase * 1.05),
              Math.round(visitBase * 1.22),
            ]}
            accent="iris"
            href={`/etalase/${umkm.slug}`}
          />
          <SparklineKpiCard
            label="Pilihan Pemasok"
            value={supplierCount}
            trendLabel="Siap dibandingkan SAW"
            icon={<Package size={18} weight="duotone" />}
            series={[2, 3, 3, 4, Math.max(4, supplierCount - 1), Math.max(4, supplierCount)]}
            accent="emerald"
            href="/umkm/supplier/rekomendasi"
          />
          <SparklineKpiCard
            label="Keputusan SAW"
            value={decisionCount}
            trendLabel="Riwayat transparan"
            icon={<ClockCounterClockwise size={18} weight="duotone" />}
            series={[1, 1, 2, 3, Math.max(3, decisionCount), Math.max(4, decisionCount + 1)]}
            accent="rose"
            href="/umkm/riwayat"
          />
        </section>

        {/* Daily Business Cockpit: Spline Chart, Quick Menu Toggle, Agenda & Promo Poster Studio */}
        <UmkmCockpitClient
          ownerName={session.nama}
          umkm={umkm}
          products={products}
          suppliers={suppliers}
          activeBriefs={permintaanList}
          stokHistory={stokHistory}
          visitChannels={visitChannels}
        />

        {/* Alex OS Circular Focus Meter + Digital Readiness Bento */}
        <BentoCard
          as="section"
          aria-label="Indikator kesiapan digital usaha"
          className="p-5 sm:p-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5">
              <CircularFocusMeter
                percent={readinessPct}
                label="Kesiapan Digital Usaha"
                sublabel={`${doneCount} dari ${readinessSteps.length} langkah fondasi digital toko Anda sudah aktif.`}
              />
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {readinessSteps.map((step) => (
                <Link
                  key={step.label}
                  href={step.href}
                  className="p-3.5 rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] hover:border-[var(--color-accent)] flex items-center justify-between gap-2.5 no-underline transition-colors"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle
                      size={18}
                      weight={step.done ? "fill" : "regular"}
                      aria-hidden="true"
                      className={
                        step.done
                          ? "text-[var(--color-success)] shrink-0"
                          : "text-[var(--color-muted)] shrink-0"
                      }
                    />
                    <span className="body-5 font-semibold text-[var(--color-ink)] truncate">
                      {step.label}
                    </span>
                  </span>
                  <span
                    className={
                      step.done
                        ? "px-2 py-0.5 rounded-full bg-[var(--color-success-subtle)] text-[var(--color-success)] text-[11px] font-bold shrink-0"
                        : "px-2 py-0.5 rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)] text-[11px] font-bold shrink-0"
                    }
                  >
                    {step.done ? "Selesai" : "Lengkapi"}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </BentoCard>

        {/* Storefront Visit Channel Analytics (QR vs Direktori vs Tautan WA) */}
        <BentoCard
          as="section"
          aria-labelledby="umkm-kanal-heading"
          className="p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <QrCode size={18} weight="duotone" aria-hidden="true" className="text-[var(--color-accent)]" />
              <h2 id="umkm-kanal-heading" className="title-2 text-[var(--color-ink)]">
                Sumber Kunjungan Etalase Anda
              </h2>
            </div>
            <Link
              href="/umkm/etalase"
              className="caption-4 text-[var(--color-accent)] hover:underline"
            >
              Buka Paket Tema &amp; QR Toko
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
                    className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-2"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="caption-4 text-[var(--color-ink)]">{ch.label}</span>
                      <span className="body-4 font-mono num text-[var(--color-ink)]">{pct}%</span>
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
                    <p className="caption-4 num">{ch.count} sesi tercatat</p>
                  </div>
                );
              })}
            </div>
          )}
        </BentoCard>

        {/* Active Creator Requests & Latest Decisions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <BentoCard as="section" className="lg:col-span-7 p-5 sm:p-6 space-y-4">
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
                        <span className="px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4 font-semibold">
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
          </BentoCard>

          <BentoCard as="section" className="lg:col-span-5 p-5 sm:p-6 space-y-4">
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
                      <span className="caption-4 px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-paper-2)] border border-[var(--color-rule)]">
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
          </BentoCard>
        </div>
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
