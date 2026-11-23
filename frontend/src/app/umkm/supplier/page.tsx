import { Suspense } from "react";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import { getUmkmSuppliers } from "@/lib/api-client";
import { AppShell } from "@/components/layout/AppShell";
import { SupplierManagerClient } from "@/components/operations/SupplierManagerClient";
import { SkeletonRows } from "@/components/ui/StateViews";

async function SupplierContent() {
  const { session } = await requireUmkmWorkspace();
  const token = (await getAuthToken()) || "";
  const suppliers = await getUmkmSuppliers(token).catch(() => []);

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="heading-3 text-[var(--color-ink)]">Daftar Pemasok Bahan Baku</h1>
          <p className="body-6 text-[var(--color-ink-2)]">
            Catat pilihan pemasok bahan baku atau kemasan beserta harga satuan, kualitas, dan lama
            pengiriman agar mudah dibandingkan.
          </p>
        </div>
        <SupplierManagerClient suppliers={suppliers} />
      </div>
    </AppShell>
  );
}

export default function SupplierPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={6} />
        </div>
      }
    >
      <SupplierContent />
    </Suspense>
  );
}
