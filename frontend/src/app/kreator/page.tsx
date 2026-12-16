import type { Metadata } from "next";
import { Suspense } from "react";
import { requireKreatorWorkspace } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import {
  getPublicKategori,
  getPublicLokasi,
  getKreatorDashboard,
  getKreatorLayanan,
  getKreatorList,
  getOpenBriefsForKreator,
  type ApiKreatorDashboard,
} from "@/lib/api-client";
import { AppShell } from "@/components/layout/AppShell";
import {
  KreatorWorkspaceClient,
  type KreatorStudioTab,
} from "@/components/kreator/KreatorWorkspaceClient";
import { WorkspaceGreetingBanner } from "@/components/ui/BentoDashboardWidgets";
import { SkeletonRows } from "@/components/ui/StateViews";

export const metadata: Metadata = {
  title: "Ruang Kerja Kreator Lokal | Pasar Lokal Pintar",
  robots: { index: false, follow: false },
};

function parseKreatorTab(raw?: string): KreatorStudioTab {
  if (raw === "pesanan" || raw === "bursa-brief" || raw === "studio") return raw;
  return "ringkasan";
}

async function KreatorContent({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const [sp, { session, kreator }] = await Promise.all([
    searchParams,
    requireKreatorWorkspace(),
  ]);
  const token = (await getAuthToken()) || "";

  const [categories, locations, kData, allCreators, openBriefs, layananList] = await Promise.all([
    getPublicKategori("KREATOR").catch(() => []),
    getPublicLokasi().catch(() => []),
    getKreatorDashboard(token).catch(
      (): ApiKreatorDashboard => ({ activeBriefs: [], history: [], opportunityRadar: [] })
    ),
    getKreatorList().catch(() => []),
    getOpenBriefsForKreator(token).catch(() => []),
    getKreatorLayanan(token).catch(() => []),
  ]);

  const incomingRequests = kData.activeBriefs || [];
  const opportunityRadar = kData.opportunityRadar || [];
  const history = kData.history || [];

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <WorkspaceGreetingBanner
          userName={session.nama}
          headline={kreator.namaStudio}
          badgeText={
            kreator.kapasitasTersedia ? "Slot Proyek Dibuka" : "Slot Proyek Ditutup"
          }
          subtitle="Pantau daya saing profil di pencarian UMKM, tanggapi pesanan masuk, ajukan penawaran brief, dan kelola paket layanan studiomu."
          quote="Visual produk yang jujur dan tajam membantu UMKM lokal naik kelas."
          actionLabel="Pratinjau Studio Publik"
          actionHref={`/kreator-lokal/${kreator.id}`}
        />

        <KreatorWorkspaceClient
          kreator={kreator}
          portofolio={kreator.portofolio || []}
          requests={incomingRequests.map((r) => ({
            id: r.id,
            kategoriJasa: r.kategoriJasa,
            deskripsi: r.deskripsi,
            anggaranMaks: r.anggaranMaks,
            tenggatHari: r.tenggatHari,
            status: r.status,
            umkmNama: r.umkm?.namaUsaha || "-",
            umkmKontak: r.umkm?.kontak || "-",
            umkmLokasi: r.umkm?.lokasi?.nama || "-",
          }))}
          categories={categories}
          locations={locations}
          opportunityRadar={opportunityRadar}
          history={history}
          openBriefs={openBriefs}
          layananList={layananList}
          initialTab={parseKreatorTab(sp.tab)}
          peers={allCreators.map((c) => ({
            id: c.id,
            kategoriId: c.kategoriId,
            kategoriNama: c.kategori?.nama || "Jasa Kreatif",
            hargaMulai: c.hargaMulai,
            estimasiHari: c.estimasiHari,
            ratingHistori: c.ratingHistori,
            kapasitasTersedia: c.kapasitasTersedia,
          }))}
        />
      </div>
    </AppShell>
  );
}

export default function KreatorPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={6} />
        </div>
      }
    >
      <KreatorContent searchParams={searchParams} />
    </Suspense>
  );
}
