import { Suspense } from "react";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import { getUmkmPermintaanList } from "@/lib/api-client";
import { AppShell } from "@/components/layout/AppShell";
import { SkeletonRows } from "@/components/ui/StateViews";
import { UmkmBriefListClient } from "@/components/umkm/UmkmBriefListClient";

async function UmkmBriefListContent() {
  const { session } = await requireUmkmWorkspace();
  const token = (await getAuthToken()) || "";
  const items = await getUmkmPermintaanList(token).catch(() => []);

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
            Menu Pembeli UMKM
          </p>
          <h1 className="heading-3 text-[var(--color-ink)]">Brief &amp; Permintaan Jasa Saya</h1>
          <p className="body-6 text-[var(--color-ink-2)]">
            Kelola brief terbuka, bandingkan penawaran kreator menggunakan metode SAW, dan pantau
            seluruh pesanan jasa Anda.
          </p>
        </div>

        <UmkmBriefListClient items={items} />
      </div>
    </AppShell>
  );
}

export default function UmkmBriefListPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={5} />
        </div>
      }
    >
      <UmkmBriefListContent />
    </Suspense>
  );
}
