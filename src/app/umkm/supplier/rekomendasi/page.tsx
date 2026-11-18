import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { SawDecisionStudio } from "@/components/saw/SawDecisionStudio";
import { SkeletonRows } from "@/components/ui/StateViews";
import { formatRupiah } from "@/lib/validators";
import type { SawAlternative, SawCriterion } from "@/lib/saw/engine";

async function RekomendasiSupplierContent() {
  const { session, umkm } = await requireUmkmWorkspace();
  const suppliers = await prisma.supplier.findMany({
    where: { umkmId: umkm.id },
    orderBy: { nama: "asc" },
  });

  const alternatives: SawAlternative<Record<string, string | number>>[] = suppliers.map((s) => ({
    id: s.id,
    name: s.nama,
    eligible: s.tersedia,
    ineligibleReason: s.tersedia ? undefined : "Stok atau jadwal kirim sedang kosong (BR-01)",
    values: {
      harga: s.hargaPerUnit,
      kualitas: s.kualitasSkor,
      waktu: s.waktuKirimHari,
    },
    meta: {
      Barang: s.bahanUtama,
      Harga: formatRupiah(s.hargaPerUnit),
      Kirim: `${s.waktuKirimHari} hari`,
    },
  }));

  const criteria: SawCriterion[] = [
    {
      id: "harga",
      label: "Harga Satuan",
      plainDescription: "Harga per unit bahan atau kemasan (Cost: makin murah makin baik).",
      direction: "cost",
      weight: 0.4,
      unit: "Rp",
    },
    {
      id: "kualitas",
      label: "Kualitas Bahan",
      plainDescription: "Skor mutu barang 1 sampai 5 (Benefit: makin tinggi makin baik).",
      direction: "benefit",
      weight: 0.35,
    },
    {
      id: "waktu",
      label: "Waktu Kirim",
      plainDescription: "Lama pengiriman dalam hari (Cost: makin cepat makin baik).",
      direction: "cost",
      weight: 0.25,
      unit: "hari",
    },
  ];

  const presets = [
    { label: "Seimbang", weights: { harga: 40, kualitas: 35, waktu: 25 } },
    { label: "Harga Termurah", weights: { harga: 65, kualitas: 20, waktu: 15 } },
    { label: "Pengiriman Cepat", weights: { harga: 25, kualitas: 25, waktu: 50 } },
  ];

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <div className="space-y-2 border-b border-[var(--color-rule)] pb-5">
          <Link
            href="/umkm/supplier"
            className="inline-flex items-center gap-1.5 min-h-[36px] body-5 text-[var(--color-ink-2)] no-underline hover:text-[var(--color-ink)]"
          >
            <ArrowLeft size={16} weight="regular" aria-hidden="true" />
            <span>Kembali ke Daftar Supplier</span>
          </Link>
          <h1 className="heading-3 text-[var(--color-ink)]">
            Hasil Rekomendasi Supplier SAW ({umkm.namaUsaha})
          </h1>
          <p className="body-6 text-[var(--color-ink-2)]">
            Menggunakan modul mesin SAW yang sama dengan Bursa Kreator. Ubah bobot prioritas untuk
            menguji sensitivitas peringkat.
          </p>
        </div>

        <SawDecisionStudio
          masalahJudul={`Pemilihan Supplier ${umkm.namaUsaha}`}
          jenis="SUPPLIER"
          alternatives={alternatives}
          initialCriteria={criteria}
          presets={presets}
          returnPath="/umkm/supplier"
        />
      </div>
    </AppShell>
  );
}

export default function RekomendasiSupplierPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={6} />
        </div>
      }
    >
      <RekomendasiSupplierContent />
    </Suspense>
  );
}

