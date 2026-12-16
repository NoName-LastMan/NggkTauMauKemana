import { Suspense } from "react";
import { requireKreatorWorkspace } from "@/lib/auth/guards";
import { getPublicKategori, getPublicLokasi } from "@/lib/api-client";
import { SkeletonRows } from "@/components/ui/StateViews";
import { KreatorProfileClient } from "@/components/kreator/KreatorProfileClient";

async function KreatorProfilContent() {
  const [{ kreator }, categories, locations] = await Promise.all([
    requireKreatorWorkspace(),
    getPublicKategori("KREATOR").catch(() => []),
    getPublicLokasi().catch(() => []),
  ]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
          Profil &amp; Portofolio Studio
        </p>
        <h1 className="heading-3 text-[var(--color-ink)]">Identitas Kreator &amp; Galeri Karya</h1>
        <p className="body-6 text-[var(--color-ink-2)]">
          Perbarui tarif mulai, status ketersediaan slot proyek, dan unggah karya terbaik agar UMKM
          makin yakin memilih studio Anda.
        </p>
      </div>

      <KreatorProfileClient
        kreator={kreator}
        portofolio={kreator.portofolio || []}
        categories={categories}
        locations={locations}
      />
    </div>
  );
}

export default function KreatorProfilPage() {
  return (
    <Suspense fallback={<SkeletonRows rows={5} />}>
      <KreatorProfilContent />
    </Suspense>
  );
}
