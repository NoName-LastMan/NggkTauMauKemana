import { Suspense } from "react";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { UmkmEtalaseManager } from "@/components/umkm/UmkmEtalaseManager";
import { SkeletonRows } from "@/components/ui/StateViews";

async function EtalaseWorkspaceLoader() {
  const { session, umkm } = await requireUmkmWorkspace();
  const [produkList, categories, locations] = await Promise.all([
    prisma.produk.findMany({
      where: { umkmId: umkm.id },
      orderBy: { dibuatPada: "desc" },
    }),
    prisma.kategori.findMany({ where: { untuk: "UMKM" }, orderBy: { nama: "asc" } }),
    prisma.lokasi.findMany({ orderBy: { nama: "asc" } }),
  ]);

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="heading-3 text-[var(--color-ink)]">Kelola Etalase Digital</h1>
          <p className="body-6 text-[var(--color-ink-2)]">
            Perbarui profil usaha, katalog produk, dan unduh QR Code untuk dibagikan ke pelanggan.
          </p>
        </div>

        <UmkmEtalaseManager
          umkm={umkm}
          produkList={produkList}
          categories={categories}
          locations={locations}
        />
      </div>
    </AppShell>
  );
}

export default function UmkmEtalasePage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={6} />
        </div>
      }
    >
      <EtalaseWorkspaceLoader />
    </Suspense>
  );
}

