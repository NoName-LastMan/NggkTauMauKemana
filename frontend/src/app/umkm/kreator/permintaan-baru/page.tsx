import { Suspense } from "react";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import { getPublicKategori, getKreatorList, getUmkmDashboard } from "@/lib/api-client";
import { AppShell } from "@/components/layout/AppShell";
import {
  CreatorBriefWizard,
  type BriefPrefill,
} from "@/components/kreator/CreatorBriefWizard";
import { SkeletonRows } from "@/components/ui/StateViews";

interface BriefSearchParams {
  kategori?: string;
  anggaran?: string;
  tenggat?: string;
  studio?: string;
  studioNama?: string;
  paket?: string;
  deliverables?: string;
  sumber?: string;
}

async function BriefPageLoader({
  searchParams,
}: {
  searchParams: Promise<BriefSearchParams>;
}) {
  const [sp, { session }] = await Promise.all([
    searchParams,
    requireUmkmWorkspace(),
  ]);
  const token = (await getAuthToken()) || "";

  const [creatorCategories, creators, dashData] = await Promise.all([
    getPublicKategori("KREATOR").catch(() => []),
    getKreatorList().catch(() => []),
    getUmkmDashboard(token).catch(() => ({ activeBriefs: [] })),
  ]);

  const existingRequests = dashData.activeBriefs || [];
  const hasPrefill = Boolean(
    sp.kategori || sp.anggaran || sp.tenggat || sp.studio || sp.paket || sp.sumber
  );

  const prefill: BriefPrefill | undefined = hasPrefill
    ? {
        kategori: sp.kategori,
        anggaran: sp.anggaran,
        tenggat: sp.tenggat,
        studioId: sp.studio,
        studioNama: sp.studioNama,
        paketJudul: sp.paket,
        deliverables: sp.deliverables,
        sumber: sp.sumber,
      }
    : undefined;

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="heading-3 text-[var(--color-ink)]">
            Cari Fotografer, Desainer &amp; Pembuat Konten
          </h1>
          <p className="body-6 text-[var(--color-ink-2)]">
            Tulis kebutuhan usaha Anda lalu beri nilai pada contoh karya yang tersedia agar sistem
            membantu mengurutkan kreator paling cocok.
          </p>
        </div>

        <CreatorBriefWizard
          creatorCategories={creatorCategories}
          prefill={prefill}
          creators={creators.map((k) => ({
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
          existingRequests={existingRequests.map((r) => ({
            id: r.id,
            kategoriJasa: r.kategoriJasa,
            deskripsi: r.deskripsi,
            anggaranMaks: r.anggaranMaks,
            tenggatHari: r.tenggatHari,
            status: r.status,
            kreatorTerpilihId: r.kreatorTerpilihId || null,
            kreatorTerpilihNama: r.kreatorTerpilih?.namaStudio || null,
            sudahDinilaiKerja:
              (Array.isArray(r.historiKerja) && r.historiKerja.length > 0) ||
              r.status === "SELESAI" ||
              r.status === "BATAL",
          }))}
        />
      </div>
    </AppShell>
  );
}

export default function PermintaanBaruPage({
  searchParams,
}: {
  searchParams: Promise<BriefSearchParams>;
}) {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={6} />
        </div>
      }
    >
      <BriefPageLoader searchParams={searchParams} />
    </Suspense>
  );
}
