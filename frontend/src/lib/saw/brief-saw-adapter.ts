import type { ApiPenawaranJasa } from "@/lib/api-client";
import type { SawAlternative, SawCriterion, SawRankedAlternative } from "./engine";

export interface ProposalSawMeta {
  offer: ApiPenawaranJasa;
  overBudget: boolean;
  overDeadline: boolean;
}

export function buildProposalSawCriteria(weights: {
  harga: number;
  hari: number;
  rating: number;
}): SawCriterion[] {
  return [
    {
      id: "harga",
      label: "Harga Tawaran",
      plainDescription: "Tarif yang diajukan kreator (Biaya: makin terjangkau makin baik).",
      direction: "cost",
      weight: weights.harga,
      unit: "Rp",
    },
    {
      id: "hari",
      label: "Estimasi Hari",
      plainDescription: "Lama pengerjaan yang diajukan (Biaya: makin cepat makin baik).",
      direction: "cost",
      weight: weights.hari,
      unit: "hari",
    },
    {
      id: "rating",
      label: "Rating Kreator",
      plainDescription: "Rekam jejak ulasan UMKM sebelumnya (Manfaat: makin tinggi makin baik).",
      direction: "benefit",
      weight: weights.rating,
      unit: "bintang",
    },
  ];
}

/**
 * Memetakan seluruh proposal masuk ke alternatif SAW dengan eligible = true agar konsisten
 * antara Mode Ringkas dan Mode Analisis Transparan SAW, sambil menandai overBudget/overDeadline.
 */
export function mapProposalsToSawAlternatives(
  proposals: ApiPenawaranJasa[],
  anggaranMaks: number,
  tenggatHari: number
): SawAlternative<ProposalSawMeta>[] {
  return proposals.map((offer) => ({
    id: offer.id,
    name: offer.kreator?.namaStudio || "Studio Kreator",
    eligible: true,
    values: {
      harga: Math.max(1, offer.hargaTawaran),
      hari: Math.max(1, offer.estimasiHari),
      rating: Math.max(0.1, offer.kreator?.ratingHistori ?? 4.5),
    },
    meta: {
      offer,
      overBudget: anggaranMaks > 0 && offer.hargaTawaran > anggaranMaks,
      overDeadline: tenggatHari > 0 && offer.estimasiHari > tenggatHari,
    },
  }));
}

export function buildPlainWinnerSummary(entry: SawRankedAlternative<ProposalSawMeta>): string {
  if (!entry.breakdown.length) {
    return "Skor seimbang di semua kriteria.";
  }
  const sorted = [...entry.breakdown].sort((a, b) => b.contribution - a.contribution);
  const top = sorted[0];
  if (top.criterionId === "harga") {
    return "Unggul pada tarif penawaran paling hemat dibanding pelamar lain.";
  }
  if (top.criterionId === "hari") {
    return `Unggul pada kecepatan pengerjaan (${entry.alternative.meta.offer.estimasiHari} hari kerja).`;
  }
  return `Unggul pada rekam jejak rating kreator (${(entry.alternative.meta.offer.kreator?.ratingHistori ?? 4.5).toFixed(1)}/5).`;
}
