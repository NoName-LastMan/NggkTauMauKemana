import { Suspense } from "react";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { getPublicKategori, getPublicLokasi } from "@/lib/api-client";
import { AppShell } from "@/components/layout/AppShell";
import { SkeletonRows } from "@/components/ui/StateViews";
import { UmkmProfilFormClient } from "@/components/umkm/UmkmProfilFormClient";

async function UmkmProfilContent() {
  const [{ session, umkm }, categories, locations] = await Promise.all([
    requireUmkmWorkspace(),
    getPublicKategori("UMKM").catch(() => []),
    getPublicLokasi().catch(() => []),
  ]);

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
            Profil Usaha UMKM
          </p>
          <h1 className="heading-3 text-[var(--color-ink)]">Identitas &amp; Kontak Usaha</h1>
          <p className="body-6 text-[var(--color-ink-2)]">
            Informasi ini membantu kreator lokal memahami jenis produk, lokasi kecamatan, dan nomor
            WhatsApp untuk koordinasi kerja sama.
          </p>
        </div>

        <UmkmProfilFormClient umkm={umkm} categories={categories} locations={locations} />
      </div>
    </AppShell>
  );
}

export default function UmkmProfilPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={5} />
        </div>
      }
    >
      <UmkmProfilContent />
    </Suspense>
  );
}
