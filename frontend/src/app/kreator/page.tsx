import { Suspense } from "react";
import { Briefcase, CheckCircle, Star } from "@phosphor-icons/react/dist/ssr";
import { requireKreatorWorkspace } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import { getKreatorDashboard, type ApiKreatorDashboard } from "@/lib/api-client";
import {
  SparklineKpiCard,
  WorkspaceGreetingBanner,
} from "@/components/ui/BentoDashboardWidgets";
import { SkeletonRows } from "@/components/ui/StateViews";
import { KreatorOrdersClient } from "@/components/kreator/KreatorOrdersClient";

async function KreatorOrdersContent() {
  const { session, kreator } = await requireKreatorWorkspace();
  const token = (await getAuthToken()) || "";

  const kData = await getKreatorDashboard(token).catch(
    (): ApiKreatorDashboard => ({ activeBriefs: [], history: [], opportunityRadar: [] })
  );

  const orders = kData.activeBriefs || [];
  const history = kData.history || [];
  const opportunityRadar = kData.opportunityRadar || [];
  const activeCount = orders.filter((o) => ["DIPILIH", "DIKERJAKAN"].includes(o.status)).length;
  const doneCount = history.filter((h) => h.selesai).length;

  return (
    <div className="space-y-6">
      <WorkspaceGreetingBanner
        userName={session.nama}
        headline={kreator.namaStudio}
        badgeText={kreator.kapasitasTersedia ? "Slot Proyek Dibuka" : "Slot Proyek Ditutup"}
        subtitle={`${kreator.kategori?.nama || "Kreator Lokal"} • ${kreator.lokasi?.nama || "Kota Semarang"} • 0% Potongan Komisi`}
        quote="Visual produk yang jujur dan tajam membantu UMKM lokal naik kelas."
        actionLabel="Lihat Profil Publik"
        actionHref={`/jasa/${kreator.id}`}
      />

      <section
        aria-label="Ringkasan performa kreator"
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <SparklineKpiCard
          label="Pesanan Aktif"
          value={activeCount}
          trendLabel="Menunggu konfirmasi & dikerjakan"
          icon={<Briefcase size={18} weight="duotone" />}
          series={[1, 1, 2, 1, Math.max(1, activeCount)]}
          accent="cobalt"
        />
        <SparklineKpiCard
          label="Proyek Selesai"
          value={doneCount}
          trendLabel="Kolaborasi tercatat UMKM"
          icon={<CheckCircle size={18} weight="duotone" />}
          series={[1, 2, 2, 3, Math.max(1, doneCount)]}
          accent="emerald"
        />
        <SparklineKpiCard
          label="Rating Histori"
          value={`${kreator.ratingHistori.toFixed(1)} / 5`}
          trendLabel="Mempengaruhi skor SAW"
          icon={<Star size={18} weight="duotone" />}
          series={[4.5, 4.6, 4.7, 4.8, kreator.ratingHistori]}
          accent="iris"
        />
      </section>

      <KreatorOrdersClient
        orders={orders}
        history={history}
        opportunityRadar={opportunityRadar}
      />
    </div>
  );
}

export default function KreatorPage() {
  return (
    <Suspense fallback={<SkeletonRows rows={6} />}>
      <KreatorOrdersContent />
    </Suspense>
  );
}
