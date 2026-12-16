import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import { getBriefPenawaran, getPermintaanDetail } from "@/lib/api-client";
import { AppShell } from "@/components/layout/AppShell";
import { SkeletonRows } from "@/components/ui/StateViews";
import { UmkmBriefDetailClient } from "@/components/umkm/UmkmBriefDetailClient";

async function UmkmBriefDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, { session }] = await Promise.all([params, requireUmkmWorkspace()]);
  const token = (await getAuthToken()) || "";

  const [brief, proposals] = await Promise.all([
    getPermintaanDetail(id, token).catch(() => null),
    getBriefPenawaran(id, token).catch(() => []),
  ]);

  if (!brief) {
    notFound();
  }

  return (
    <AppShell user={session}>
      <UmkmBriefDetailClient brief={brief} proposals={proposals} />
    </AppShell>
  );
}

export default function UmkmBriefDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={6} />
        </div>
      }
    >
      <UmkmBriefDetailContent params={params} />
    </Suspense>
  );
}
