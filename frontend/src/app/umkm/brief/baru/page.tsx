import { Suspense } from "react";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { getPublicKategori } from "@/lib/api-client";
import { AppShell } from "@/components/layout/AppShell";
import { SkeletonRows } from "@/components/ui/StateViews";
import { UmkmBriefCreateClient } from "@/components/umkm/UmkmBriefCreateClient";

async function UmkmBriefBaruContent({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string; anggaran?: string; tenggat?: string }>;
}) {
  const [{ session }, sp, categories] = await Promise.all([
    requireUmkmWorkspace(),
    searchParams,
    getPublicKategori("KREATOR").catch(() => []),
  ]);

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
            Buat Brief Kebutuhan
          </p>
          <h1 className="heading-3 text-[var(--color-ink)]">
            Tuliskan kebutuhan kreatif usahamu
          </h1>
          <p className="body-6 text-[var(--color-ink-2)]">
            Kreator lokal terverifikasi akan mengirimkan proposal harga &amp; estimasi waktu agar
            Anda bisa membandingkan pilihan paling cocok.
          </p>
        </div>

        <UmkmBriefCreateClient
          categories={categories}
          initialKategori={sp.kategori}
          initialAnggaran={sp.anggaran}
          initialTenggat={sp.tenggat}
        />
      </div>
    </AppShell>
  );
}

export default function UmkmBriefBaruPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string; anggaran?: string; tenggat?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={5} />
        </div>
      }
    >
      <UmkmBriefBaruContent searchParams={searchParams} />
    </Suspense>
  );
}
