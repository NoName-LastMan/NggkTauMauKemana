import { Suspense } from "react";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import { getPublicKategori, getKreatorList, getUmkmDashboard } from "@/lib/api-client";
import { AppShell } from "@/components/layout/AppShell";
import { CreatorBriefWizard } from "@/components/kreator/CreatorBriefWizard";
import { SkeletonRows } from "@/components/ui/StateViews";

async function BriefPageLoader() {
  const { session, umkm } = await requireUmkmWorkspace();
  const token = (await getAuthToken()) || "";

  const [creatorCategories, creators, dashData] = await Promise.all([
    getPublicKategori("KREATOR").catch(() => []),
    getKreatorList().catch(() => []),
    getUmkmDashboard(token).catch(() => ({ activeBriefs: [] })),
  ]);

  const existingRequests = dashData.activeBriefs || [];

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="heading-3 text-[var(--color-ink)]">
            Formulir Permintaan Jasa Kreator Lokal
          </h1>
          <p className="body-6 text-[var(--color-ink-2)]">
            Ajukan kebutuhan desain logo, foto produk, atau konten promosi lalu nilai kecocokan
            portofolio untuk dihitung oleh mesin SAW.
          </p>
        </div>

        <CreatorBriefWizard
          creatorCategories={creatorCategories}
          creators={creators.map((k: any) => ({
            id: k.id,
            namaStudio: k.namaStudio,
            kategoriNama: k.kategori?.nama || "-",
            lokasiNama: k.lokasi?.nama || "-",
            hargaMulai: k.hargaMulai,
            estimasiHari: k.estimasiHari,
            kapasitasTersedia: k.kapasitasTersedia,
            ratingHistori: k.ratingHistori,
            contohGambar: k.portofolio?.[0]?.gambar || "/images/hero-umkm-kopi.jpg",
            contohJudul: k.portofolio?.[0]?.judul || "Portofolio Karya",
          }))}
          existingRequests={existingRequests.map((r: any) => ({
            id: r.id,
            kategoriJasa: r.kategoriJasa,
            deskripsi: r.deskripsi,
            anggaranMaks: r.anggaranMaks,
            tenggatHari: r.tenggatHari,
            status: r.status,
            kreatorTerpilihId: r.kreatorTerpilihId || null,
            kreatorTerpilihNama: r.kreatorTerpilih?.namaStudio || null,
            sudahDinilaiKerja: false,
          }))}
        />
      </div>
    </AppShell>
  );
}

export default function PermintaanBaruPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={6} />
        </div>
      }
    >
      <BriefPageLoader />
    </Suspense>
  );
}
