import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import { getUmkmProduk, getUmkmStok, getUmkmSuppliers } from "@/lib/api-client";
import { AppShell } from "@/components/layout/AppShell";
import { StockEstimatorClient } from "@/components/operations/StockEstimatorClient";
import { SkeletonRows } from "@/components/ui/StateViews";

async function StockContent() {
  const { session } = await requireUmkmWorkspace();
  const token = (await getAuthToken()) || "";
  const [rows, produkList, supplierList] = await Promise.all([
    getUmkmStok(token).catch(() => []),
    getUmkmProduk(token).catch(() => []),
    getUmkmSuppliers(token).catch(() => []),
  ]);

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <div className="space-y-2 border-b border-[var(--color-rule)] pb-5">
          <Link
            href="/umkm/supplier"
            className="inline-flex items-center gap-1.5 min-h-[36px] body-5 text-[var(--color-ink-2)] no-underline hover:text-[var(--color-ink)]"
          >
            <ArrowLeft size={16} weight="regular" aria-hidden="true" />
            <span>Kembali ke Daftar Pemasok</span>
          </Link>
          <h1 className="heading-3 text-[var(--color-ink)]">Hitung Persiapan Stok Besok</h1>
          <p className="body-6 text-[var(--color-ink-2)]">
            Perkirakan jumlah porsi atau bahan yang perlu disiapkan besok agar dagangan tidak
            kehabisan saat ramai maupun tersisa banyak saat sepi.
          </p>
        </div>

        <StockEstimatorClient
          history={rows.map((r) => ({
            ...r,
            dibuatPada: typeof r.dibuatPada === "string" ? r.dibuatPada : new Date(r.dibuatPada).toISOString(),
          }))}
          catalogProducts={produkList.map((p) => ({
            id: p.id,
            nama: p.nama,
            harga: p.harga,
          }))}
          activeSuppliers={supplierList
            .filter((s) => s.tersedia)
            .map((s) => ({
              id: s.id,
              nama: s.nama,
              bahanUtama: s.bahanUtama,
              hargaPerUnit: s.hargaPerUnit,
            }))}
        />
      </div>
    </AppShell>
  );
}

export default function StokPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={5} />
        </div>
      }
    >
      <StockContent />
    </Suspense>
  );
}
