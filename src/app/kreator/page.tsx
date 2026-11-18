import { Suspense } from "react";
import { requireKreatorWorkspace } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { KreatorWorkspaceClient } from "@/components/kreator/KreatorWorkspaceClient";
import { SkeletonRows } from "@/components/ui/StateViews";

async function KreatorContent() {
  const { session, kreator } = await requireKreatorWorkspace();

  const [categories, locations, incomingRequests] = await Promise.all([
    prisma.kategori.findMany({ where: { untuk: "KREATOR" }, orderBy: { nama: "asc" } }),
    prisma.lokasi.findMany({ orderBy: { nama: "asc" } }),
    prisma.permintaanJasa.findMany({
      where: { kreatorTerpilihId: kreator.id },
      include: { umkm: { include: { lokasi: true } } },
      orderBy: { dibuatPada: "desc" },
    }),
  ]);

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="heading-3 text-[var(--color-ink)]">Ruang Kerja Kreator Lokal</h1>
          <p className="body-6 text-[var(--color-ink-2)]">
            Kelola portofolio, perbarui ketersediaan kapasitas, dan tanggapi permintaan jasa UMKM.
          </p>
        </div>

        <KreatorWorkspaceClient
          kreator={kreator}
          portofolio={kreator.portofolio}
          requests={incomingRequests.map((r) => ({
            id: r.id,
            kategoriJasa: r.kategoriJasa,
            deskripsi: r.deskripsi,
            anggaranMaks: r.anggaranMaks,
            tenggatHari: r.tenggatHari,
            status: r.status,
            umkmNama: r.umkm.namaUsaha,
            umkmKontak: r.umkm.kontak,
            umkmLokasi: r.umkm.lokasi.nama,
          }))}
          categories={categories}
          locations={locations}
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

