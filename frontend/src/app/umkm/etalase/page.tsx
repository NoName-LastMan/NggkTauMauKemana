import { Suspense } from "react";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import { getUmkmProduk, getPublicKategori, getPublicLokasi } from "@/lib/api-client";
import { AppShell } from "@/components/layout/AppShell";
import { UmkmEtalaseManager } from "@/components/umkm/UmkmEtalaseManager";
import { SkeletonRows } from "@/components/ui/StateViews";

async function EtalaseWorkspaceLoader() {
  const { session, umkm } = await requireUmkmWorkspace();
  const token = (await getAuthToken()) || "";

  const [produkList, categories, locations] = await Promise.all([
    getUmkmProduk(token).catch(() => []),
    getPublicKategori("UMKM").catch(() => []),
    getPublicLokasi().catch(() => []),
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
