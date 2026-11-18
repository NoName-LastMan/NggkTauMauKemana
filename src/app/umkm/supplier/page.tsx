import { Suspense } from "react";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { SupplierManagerClient } from "@/components/operations/SupplierManagerClient";
import { SkeletonRows } from "@/components/ui/StateViews";

async function SupplierContent() {
  const { session, umkm } = await requireUmkmWorkspace();
  const suppliers = await prisma.supplier.findMany({
    where: { umkmId: umkm.id },
    orderBy: { nama: "asc" },
  });

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="heading-3 text-[var(--color-ink)]">Kelola Supplier dan Kriteria</h1>
          <p className="body-6 text-[var(--color-ink-2)]">
            Catat alternatif pemasok bahan baku atau kemasan beserta kriteria harga, kualitas, dan
            waktu pengiriman.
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

