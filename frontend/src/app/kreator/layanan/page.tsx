import { Suspense } from "react";
import { requireKreatorWorkspace } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import { getKreatorLayanan } from "@/lib/api-client";
import { SkeletonRows } from "@/components/ui/StateViews";
import { KreatorGigsClient } from "@/components/kreator/KreatorGigsClient";

async function KreatorLayananContent() {
  await requireKreatorWorkspace();
  const token = (await getAuthToken()) || "";
  const layananList = await getKreatorLayanan(token).catch(() => []);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
          Menu Penjual Kreator
        </p>
        <h1 className="heading-3 text-[var(--color-ink)]">Kelola Paket Jasa (Gigs)</h1>
        <p className="body-6 text-[var(--color-ink-2)]">
          Paket jasa yang aktif langsung tampil di katalog publik `/jasa` dan dapat dipesan langsung
          oleh UMKM tanpa potongan komisi.
        </p>
      </div>

      <KreatorGigsClient initialItems={layananList} />
    </div>
  );
}

export default function KreatorLayananPage() {
  return (
    <Suspense fallback={<SkeletonRows rows={5} />}>
      <KreatorLayananContent />
    </Suspense>
  );
}
