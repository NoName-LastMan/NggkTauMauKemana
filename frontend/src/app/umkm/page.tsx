import { Suspense } from "react";
import { Briefcase, CheckCircle, FileText } from "@phosphor-icons/react/dist/ssr";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import { getUmkmDashboard, type ApiUmkmDashboard } from "@/lib/api-client";
import { AppShell } from "@/components/layout/AppShell";
import {
  SparklineKpiCard,
  WorkspaceGreetingBanner,
} from "@/components/ui/BentoDashboardWidgets";
import { SkeletonRows } from "@/components/ui/StateViews";
import { UmkmOrdersClient } from "@/components/umkm/UmkmOrdersClient";

async function UmkmDashboardContent() {
  const { session, umkm } = await requireUmkmWorkspace();
  const token = (await getAuthToken()) || "";
  const dashData = await getUmkmDashboard(token).catch(
    (): ApiUmkmDashboard => ({
      umkm,
      ringkasan: { briefTerbuka: 0, pesananBerjalan: 0, pesananSelesai: 0 },
      pesananTerbaru: [],
      productCount: 0,
      supplierCount: 0,
      activeBriefs: [],
      recentLogs: [],
    })
  );

  const ringkasan = dashData.ringkasan ?? {
    briefTerbuka: 0,
    pesananBerjalan: 0,
    pesananSelesai: 0,
  };
  const orders = dashData.pesananTerbaru ?? dashData.activeBriefs ?? [];

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <WorkspaceGreetingBanner
          userName={session.nama}
          headline={umkm.namaUsaha}
          badgeText="Pembeli Jasa UMKM Terverifikasi"
          subtitle={`${umkm.kategori?.nama || "UMKM Lokal"} • ${umkm.lokasi?.nama || "Kota Semarang"} • 0% Komisi Platform`}
          quote="Foto produk tajam dan identitas kemasan rapi membuat usaha lokal lebih dipercaya pembeli."
          actionLabel="Cari Paket Jasa Kreator"
          actionHref="/jasa"
        />

        <section
          aria-label="Ringkasan pesanan jasa UMKM"
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <SparklineKpiCard
            label="Brief Terbuka"
            value={ringkasan.briefTerbuka}
            trendLabel="Menunggu penawaran kreator"
            icon={<FileText size={18} weight="duotone" />}
            series={[1, 1, 2, 1, Math.max(1, ringkasan.briefTerbuka)]}
            accent="iris"
            href="/umkm/brief"
          />
          <SparklineKpiCard
            label="Pesanan Berjalan"
            value={ringkasan.pesananBerjalan}
            trendLabel="Sedang dikerjakan kreator"
            icon={<Briefcase size={18} weight="duotone" />}
            series={[1, 2, 1, 2, Math.max(1, ringkasan.pesananBerjalan)]}
            accent="cobalt"
          />
          <SparklineKpiCard
            label="Kolaborasi Selesai"
            value={ringkasan.pesananSelesai}
            trendLabel="Terverifikasi & berulas"
            icon={<CheckCircle size={18} weight="duotone" />}
            series={[0, 1, 1, 2, Math.max(1, ringkasan.pesananSelesai)]}
            accent="emerald"
          />
        </section>

        <UmkmOrdersClient orders={orders} />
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
