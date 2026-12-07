import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import {
  getBriefPenawaran,
  getPermintaanDetail,
  getKreatorList,
  type ApiPermintaanJasa,
} from "@/lib/api-client";
import { AppShell } from "@/components/layout/AppShell";
import { BriefProposalsPanel } from "@/components/kreator/BriefProposalsPanel";
import { SawDecisionStudio } from "@/components/saw/SawDecisionStudio";
import { SkeletonRows } from "@/components/ui/StateViews";
import { formatRupiah } from "@/lib/validators";
import type { SawAlternative, SawCriterion } from "@/lib/saw/engine";
import { parseCalibratedWeightsFromParams } from "@/lib/saw/health";

async function RekomendasiKreatorContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, sp, { session, umkm }] = await Promise.all([
    params,
    searchParams,
    requireUmkmWorkspace(),
  ]);
  const fitQuery = typeof sp.fit === "string" ? sp.fit : undefined;
  const calibratedWeights = parseCalibratedWeightsFromParams(sp, ["harga", "rating", "kesesuaian"]);
  const token = (await getAuthToken()) || "";

  let permintaan: ApiPermintaanJasa | null = null;
  try {
    permintaan = await getPermintaanDetail(id, token);
  } catch {
    notFound();
  }
  if (!permintaan) notFound();

  let fitMap: Record<string, number> = {};
  if (fitQuery) {
    try {
      fitMap = JSON.parse(decodeURIComponent(fitQuery)) as Record<string, number>;
    } catch {
      fitMap = {};
    }
  }

  const [kreators, proposals] = await Promise.all([
    getKreatorList().catch(() => []),
    getBriefPenawaran(id, token).catch(() => []),
  ]);

  // Mandatory category & capacity/deadline filtering BEFORE scoring
  const alternatives: SawAlternative<Record<string, string | number>>[] = kreators
    .filter((k) => k.kategori?.nama === permintaan.kategoriJasa)
    .map((k) => {
      const reasons: string[] = [];
      if (!k.kapasitasTersedia) reasons.push("Kapasitas sedang penuh");
      if (k.estimasiHari > permintaan.tenggatHari) {
        reasons.push(`Estimasi ${k.estimasiHari} hari melebihi tenggat ${permintaan.tenggatHari} hari`);
      }

      return {
        id: k.id,
        name: k.namaStudio,
        eligible: reasons.length === 0,
        ineligibleReason: reasons.join(" dan "),
        values: {
          harga: k.hargaMulai,
          rating: k.ratingHistori,
          kesesuaian: Number(fitMap[k.id] ?? 4),
        },
        meta: {
          Lokasi: k.lokasi?.nama || "-",
          Estimasi: `${k.estimasiHari} hari`,
          Tarif: formatRupiah(k.hargaMulai),
        },
      };
    });

  const criteria: SawCriterion[] = [
    {
      id: "harga",
      label: "Harga Jasa",
      plainDescription: "Tarif mulai pengerjaan dari kreator (Cost: makin rendah makin baik).",
      direction: "cost",
      weight: 0.4,
      unit: "Rp",
    },
    {
      id: "rating",
      label: "Rating Histori",
      plainDescription: "Penilaian dari riwayat kerja sama tercatat (Benefit: makin tinggi makin baik).",
      direction: "benefit",
      weight: 0.35,
    },
    {
      id: "kesesuaian",
      label: "Kesesuaian Portofolio",
      plainDescription: "Skor kecocokan gaya visual 1 hingga 5 yang Anda berikan (Benefit).",
      direction: "benefit",
      weight: 0.25,
    },
  ];

  const candidateContacts: Record<
    string,
    { kontak: string; tarifLabel: string; estimasiLabel: string; lokasi: string }
  > = {};
  const candidateImages: Record<string, string> = {};
  for (const k of kreators) {
    candidateContacts[k.id] = {
      kontak: k.kontak,
      tarifLabel: formatRupiah(k.hargaMulai),
      estimasiLabel: `${k.estimasiHari} hari`,
      lokasi: k.lokasi?.nama || "-",
    };
    if (k.portofolio && k.portofolio[0]?.gambar) {
      candidateImages[k.id] = k.portofolio[0].gambar;
    }
  }

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <div className="space-y-2 border-b border-[var(--color-rule)] pb-5">
          <Link
            href="/umkm/kreator/permintaan-baru"
            className="inline-flex items-center gap-1.5 min-h-[36px] body-5 text-[var(--color-ink-2)] no-underline hover:text-[var(--color-ink)]"
          >
            <ArrowLeft size={16} weight="regular" aria-hidden="true" />
            <span>Kembali ke Formulir Permintaan</span>
          </Link>
          <h1 className="heading-3 text-[var(--color-ink)]">
            Perbandingan Kreator Terbaik: {permintaan.kategoriJasa}
          </h1>
          <p className="body-6 text-[var(--color-ink-2)]">
            Kebutuhan: {permintaan.deskripsi} (Anggaran {formatRupiah(permintaan.anggaranMaks)},
            Tenggat {permintaan.tenggatHari} hari)
          </p>
        </div>

        <BriefProposalsPanel
          briefId={permintaan.id}
          briefStatus={permintaan.status}
          proposals={proposals}
        />

        <SawDecisionStudio
          masalahJudul={`Pemilihan Kreator: ${permintaan.kategoriJasa}`}
          jenis="KREATOR"
          referensiId={permintaan.id}
          alternatives={alternatives}
          initialCriteria={criteria}
          hasExplicitFit={Boolean(fitQuery)}
          calibratedWeights={calibratedWeights}
          readOnlyReason={
            permintaan.status === "SELESAI" || permintaan.status === "BATAL"
              ? `Permintaan jasa ini sudah berstatus ${permintaan.status}. Anda tetap dapat menguji simulasi bobot dan titik balik, namun penetapan kreator baru telah dikunci.`
              : undefined
          }
          agreementContext={{
            umkmNama: umkm.namaUsaha,
            briefJudul: permintaan.kategoriJasa,
            briefDeskripsi: permintaan.deskripsi,
            tenggatHari: permintaan.tenggatHari,
            anggaranMaks: permintaan.anggaranMaks,
          }}
          candidateContacts={candidateContacts}
          candidateImages={candidateImages}
          presets={[
            { label: "Seimbang", weights: { harga: 40, rating: 35, kesesuaian: 25 } },
            { label: "Hemat Biaya", weights: { harga: 65, rating: 20, kesesuaian: 15 } },
            { label: "Kualitas & Rating", weights: { harga: 15, rating: 50, kesesuaian: 35 } },
            { label: "Fokus Gaya Visual", weights: { harga: 20, rating: 25, kesesuaian: 55 } },
          ]}
          returnPath="/umkm/kreator/permintaan-baru"
        />
      </div>
    </AppShell>
  );
}

export default function RekomendasiKreatorPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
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
      <RekomendasiKreatorContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
