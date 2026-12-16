import { Suspense } from "react";
import { requireKreatorWorkspace } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import { getKreatorPenawaran, getOpenBriefsForKreator } from "@/lib/api-client";
import { SkeletonRows } from "@/components/ui/StateViews";
import { KreatorOpenBriefsClient } from "@/components/kreator/KreatorOpenBriefsClient";

async function KreatorBriefContent() {
  await requireKreatorWorkspace();
  const token = (await getAuthToken()) || "";
  const [openBriefs, myProposals] = await Promise.all([
    getOpenBriefsForKreator(token).catch(() => []),
    getKreatorPenawaran(token).catch(() => []),
  ]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
          Bursa Brief Terbuka
        </p>
        <h1 className="heading-3 text-[var(--color-ink)]">Cari Brief Kebutuhan UMKM</h1>
        <p className="body-6 text-[var(--color-ink-2)]">
          Ajukan penawaran harga dan estimasi pengerjaan terbaik Anda ke brief terbuka dari pelaku
          UMKM lokal.
        </p>
      </div>

      <KreatorOpenBriefsClient openBriefs={openBriefs} myProposals={myProposals} />
    </div>
  );
}

export default function KreatorBriefPage() {
  return (
    <Suspense fallback={<SkeletonRows rows={5} />}>
      <KreatorBriefContent />
    </Suspense>
  );
}
