import { Suspense } from "react";
import Link from "next/link";
import {
  Storefront,
  Palette,
  Package,
  ClockCounterClockwise,
  CheckCircle,
  Eye,
  ArrowRight,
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
import {
  UmkmCockpitClient,
  type UmkmCockpitTab,
} from "@/components/umkm/UmkmCockpitClient";

function parseUmkmTab(raw?: string): UmkmCockpitTab {
  if (raw === "menu" || raw === "kolaborasi" || raw === "poster") return raw;
  return "prioritas";
}

async function UmkmDashboardContent({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const [sp, { session, umkm }] = await Promise.all([
    searchParams,
    requireUmkmWorkspace(),
  ]);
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

  const produkCount = dashData.productCount || products.length;
  const permintaanList = dashData.activeBriefs || [];
  const supplierCount = dashData.supplierCount || suppliers.length;
  const recentLogs = dashData.recentLogs || [];
  const decisionCount = dashData.decisionCount ?? recentLogs.length;
  const visitChannels = dashData.visitChannels || { qr: 0, direktori: 0, tautan: 0 };

  const stageOneDone = umkm.statusVerifikasi === "TERVERIFIKASI" && produkCount > 0;
  const stageTwoDone =
    permintaanList.some((b) => Boolean(b.kreatorTerpilihId) || b.status === "SELESAI") ||
    recentLogs.some((l) => l.jenis === "KREATOR");
  const stageThreeDone = supplierCount > 0 && (stokHistory.length > 0 || decisionCount > 0);

  const upgradeStages = [
    {
      step: "01",
      title: "Toko, 10 Tema & QR",
      detail: `${produkCount} produk aktif · Tema ${umkm.temaEtalase || "cobalt"}`,
      done: stageOneDone,
      cta: stageOneDone ? "Kelola Toko" : "Lengkapi Toko",
      href: "/umkm/etalase",
    },
    {
      step: "02",
      title: "Upgrade Visual Kreator",
      detail:
        permintaanList.length > 0
          ? `${permintaanList.length} brief kolaborasi tercatat`
          : "Foto produk, logo & kemasan lokal",
      done: stageTwoDone,
      cta: stageTwoDone ? "Lihat Brief" : "Cari Kreator",
      href: "/umkm/kreator/permintaan-baru",
    },
    {
      step: "03",
      title: "Operasional & Pasokan",
      detail: `${supplierCount} pemasok · ${stokHistory.length} proyeksi stok`,
      done: stageThreeDone,
      cta: stageThreeDone ? "Riwayat SAW" : "Kelola Pemasok",
      href: stageThreeDone ? "/umkm/riwayat" : "/umkm/supplier",
    },
  ];

  const completedStages = upgradeStages.filter((s) => s.done).length;
  const readinessPct = Math.round(
    ((completedStages + (produkCount > 0 ? 0.5 : 0) + (supplierCount > 0 ? 0.5 : 0)) /
      (upgradeStages.length + 1)) *
      100
  );
  const visitBase = Math.max(12, Math.round((umkm.jumlahKunjungan || 48) / 6));

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        {/* 1. Greeting Banner */}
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
            Ikuti 3 tahap naik kelas usaha dan kelola operasional harian gerai dari satu kokpit.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            {umkm.statusVerifikasi === "TERVERIFIKASI" && (
              <Button href={`/etalase/${umkm.slug}`} variant="secondary" size="sm">
                <Eye size={16} weight="regular" aria-hidden="true" />
                <span>Pratinjau Toko Publik</span>
              </Button>
            )}
            <Button href="/kreator-lokal?smart=1" variant="secondary" size="sm">
              <Palette size={16} weight="regular" aria-hidden="true" />
              <span>Galeri Kreator SAW</span>
            </Button>
            <Button href="/umkm/kreator/permintaan-baru" variant="primary" size="sm">
              <Palette size={16} weight="regular" aria-hidden="true" />
              <span>Buat Brief Kreator</span>
            </Button>
          </div>
        </div>

        {/* 2. Interactive 3-Stage Upgrade Stepper */}
        <BentoCard
          as="section"
          aria-label="Peta 3 tahap naik kelas UMKM"
          className="p-5 sm:p-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-4">
              <CircularFocusMeter
                percent={Math.min(100, Math.max(15, readinessPct))}
                label="Indeks Progres Naik Kelas"
                sublabel={`${completedStages} dari ${upgradeStages.length} tahap utama transformasi UMKM sudah aktif.`}
              />
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {upgradeStages.map((stage) => (
                <Link
                  key={stage.step}
                  href={stage.href}
                  className="group p-4 rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-2)]/70 hover:border-[var(--color-accent)] flex flex-col justify-between gap-3 no-underline transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-extrabold num text-[var(--color-accent)]">
                        Tahap {stage.step}
                      </span>
                      <span
                        className={
                          stage.done
                            ? "inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--color-success-subtle)] text-[var(--color-success)] text-[11px] font-bold"
                            : "px-2 py-0.5 rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)] text-[11px] font-bold"
                        }
                      >
                        {stage.done && <CheckCircle size={12} weight="fill" aria-hidden="true" />}
                        {stage.done ? "Aktif" : "Berikutnya"}
                      </span>
                    </div>
                    <h2 className="body-4 font-bold text-[var(--color-ink)]">{stage.title}</h2>
                    <p className="caption-4 text-[var(--color-ink-2)]">{stage.detail}</p>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-accent)] group-hover:underline">
                    <span>{stage.cta}</span>
                    <ArrowRight size={13} weight="bold" className="m-arrow" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </BentoCard>

        {/* 3. 4 Compact Sparkline KPI Cards */}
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
            trendLabel="Via QR, Direktori & WA"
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

        {/* 4. Focused 4-Tab Daily Business Cockpit */}
        <UmkmCockpitClient
          ownerName={session.nama}
          umkm={umkm}
          products={products}
          suppliers={suppliers}
          activeBriefs={permintaanList}
          stokHistory={stokHistory}
          visitChannels={visitChannels}
          recentLogs={recentLogs}
          initialTab={parseUmkmTab(sp.tab)}
        />
      </div>
    </AppShell>
  );
}

export default function UmkmHomePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={5} />
        </div>
      }
    >
      <UmkmDashboardContent searchParams={searchParams} />
    </Suspense>
  );
}
