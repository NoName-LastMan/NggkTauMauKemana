import { Suspense } from "react";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { CreatorBriefWizard } from "@/components/kreator/CreatorBriefWizard";
import { SkeletonRows } from "@/components/ui/StateViews";

async function BriefPageLoader() {
  const { session, umkm } = await requireUmkmWorkspace();

  const [creatorCategories, creators, existingRequests] = await Promise.all([
    prisma.kategori.findMany({ where: { untuk: "KREATOR" }, orderBy: { nama: "asc" } }),
    prisma.kreator.findMany({
      where: { statusVerifikasi: "TERVERIFIKASI" },
      include: { kategori: true, lokasi: true, portofolio: true },
      orderBy: { ratingHistori: "desc" },
    }),
    prisma.permintaanJasa.findMany({
      where: { umkmId: umkm.id },
      include: {
        kreatorTerpilih: { select: { namaStudio: true } },
        historiKerja: { select: { id: true } },
      },
      orderBy: { dibuatPada: "desc" },
    }),
  ]);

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
          creators={creators.map((k) => ({
            id: k.id,
            namaStudio: k.namaStudio,
            kategoriNama: k.kategori.nama,
            lokasiNama: k.lokasi.nama,
            hargaMulai: k.hargaMulai,
            estimasiHari: k.estimasiHari,
            kapasitasTersedia: k.kapasitasTersedia,
            ratingHistori: k.ratingHistori,
            contohGambar: k.portofolio[0]?.gambar ?? "/images/creator-studio-session.jpg",
            contohJudul: k.portofolio[0]?.judul ?? k.namaStudio,
          }))}
          existingRequests={existingRequests.map((r) => ({
            id: r.id,
            kategoriJasa: r.kategoriJasa,
            deskripsi: r.deskripsi,
            anggaranMaks: r.anggaranMaks,
            tenggatHari: r.tenggatHari,
            status: r.status,
            kreatorTerpilihId: r.kreatorTerpilihId,
            kreatorTerpilihNama: r.kreatorTerpilih?.namaStudio ?? null,
            sudahDinilaiKerja: r.historiKerja.length > 0,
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

