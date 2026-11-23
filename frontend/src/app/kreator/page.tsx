import type { Metadata } from "next";
import { Suspense } from "react";
import { requireKreatorWorkspace } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import {
  getPublicKategori,
  getPublicLokasi,
  getKreatorDashboard,
  getKreatorList,
  type ApiKreatorDashboard,
} from "@/lib/api-client";
import { AppShell } from "@/components/layout/AppShell";
import { KreatorWorkspaceClient } from "@/components/kreator/KreatorWorkspaceClient";
import { SkeletonRows } from "@/components/ui/StateViews";

export const metadata: Metadata = {
  title: "Ruang Kerja Kreator Lokal | Pasar Lokal Pintar",
  robots: { index: false, follow: false },
};

async function KreatorContent() {
  const { session, kreator } = await requireKreatorWorkspace();
  const token = (await getAuthToken()) || "";

  const [categories, locations, kData, allCreators] = await Promise.all([
    getPublicKategori("KREATOR").catch(() => []),
    getPublicLokasi().catch(() => []),
    getKreatorDashboard(token).catch(
      (): ApiKreatorDashboard => ({ activeBriefs: [], history: [], opportunityRadar: [] })
    ),
    getKreatorList().catch(() => []),
  ]);

  const incomingRequests = kData.activeBriefs || [];
  const opportunityRadar = kData.opportunityRadar || [];
  const history = kData.history || [];

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="heading-3 text-[var(--color-ink)]">Ruang Kerja Kreator Lokal</h1>
          <p className="body-6 text-[var(--color-ink-2)]">
            Pantau daya saing profil di pencarian UMKM, kelola slot proyek, dan temukan kecamatan
            dengan kebutuhan jasa tertinggi.
          </p>
        </div>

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

export default function KreatorPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={6} />
        </div>
      }
    >
      <KreatorContent />
    </Suspense>
  );
}
