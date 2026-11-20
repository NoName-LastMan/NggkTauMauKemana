import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import { getUmkmSuppliers } from "@/lib/api-client";
import { AppShell } from "@/components/layout/AppShell";
import { SawDecisionStudio } from "@/components/saw/SawDecisionStudio";
import { SkeletonRows } from "@/components/ui/StateViews";
import { formatRupiah } from "@/lib/validators";
import type { SawAlternative, SawCriterion } from "@/lib/saw/engine";
import { parseCalibratedWeightsFromParams } from "@/lib/saw/health";

async function RekomendasiSupplierContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [sp, { session, umkm }] = await Promise.all([searchParams, requireUmkmWorkspace()]);
  const token = (await getAuthToken()) || "";
  const suppliers = await getUmkmSuppliers(token).catch(() => []);
  const calibratedWeights = parseCalibratedWeightsFromParams(sp, ["harga", "kualitas", "waktu"]);

  const alternatives: SawAlternative<Record<string, string | number>>[] = suppliers.map((s) => {
    const reasons: string[] = [];
    if (!s.tersedia) reasons.push("Stok atau jadwal kirim sedang tidak tersedia");
    if (s.hargaPerUnit <= 0) reasons.push("Harga satuan belum valid");
    if (s.waktuKirimHari <= 0) reasons.push("Waktu kirim belum diisi minimal 1 hari");
    if (s.kualitasSkor < 1 || s.kualitasSkor > 5) reasons.push("Skor kualitas di luar rentang 1 sampai 5");

    return {
      id: s.id,
      name: s.nama,
      eligible: reasons.length === 0,
      ineligibleReason: reasons.length > 0 ? reasons.join("; ") : undefined,
      values: {
        harga: Math.max(1, s.hargaPerUnit),
        kualitas: Math.min(5, Math.max(1, s.kualitasSkor)),
        waktu: Math.max(1, s.waktuKirimHari),
      },
      meta: {
        Barang: s.bahanUtama,
        Harga: formatRupiah(s.hargaPerUnit),
        Kirim: `${s.waktuKirimHari} hari`,
      },
    };
  });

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
          <h1 className="heading-3 text-[var(--color-ink)]">Mesin Rekomendasi Supplier (SAW)</h1>
          <p className="body-6 text-[var(--color-ink-2)] max-w-[70ch]">
            Pilih supplier terbaik dengan pembobotan objektif. Sesuaikan bobot prioritas untuk
            melihat bagaimana peringkat berubah sebelum menetapkan pilihan.
          </p>
        </div>

        <SawDecisionStudio
          masalahJudul={`Rekomendasi Pemasok ${umkm.namaUsaha}`}
          jenis="SUPPLIER"
          alternatives={alternatives}
          initialCriteria={criteria}
          calibratedWeights={calibratedWeights}
          presets={[
            { label: "Seimbang", weights: { harga: 40, kualitas: 35, waktu: 25 } },
            { label: "Hemat Harga", weights: { harga: 65, kualitas: 20, waktu: 15 } },
            { label: "Mutu Bahan", weights: { harga: 20, kualitas: 60, waktu: 20 } },
            { label: "Kirim Cepat", weights: { harga: 20, kualitas: 25, waktu: 55 } },
          ]}
          returnPath="/umkm/supplier"
        />
      </div>
    </AppShell>
  );
}

export default function RekomendasiSupplierPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={6} />
        </div>
      }
    >
      <RekomendasiSupplierContent searchParams={searchParams} />
    </Suspense>
  );
}
