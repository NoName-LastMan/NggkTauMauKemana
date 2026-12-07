import { evaluateSaw, type SawAlternative, type SawCriterion } from "./engine";

export type SmartPriority = "seimbang" | "hemat" | "cepat" | "kualitas";

export interface SmartSortableItem {
  id: string;
  label: string;
  harga: number;
  estimasiHari: number;
  rating: number;
}

export interface SmartRankedItem<T extends SmartSortableItem> {
  item: T;
  rank: number;
  scorePercent: number;
}

const PRIORITY_WEIGHTS: Record<SmartPriority, { harga: number; hari: number; rating: number }> = {
  seimbang: { harga: 0.35, hari: 0.25, rating: 0.4 },
  hemat: { harga: 0.65, hari: 0.15, rating: 0.2 },
  cepat: { harga: 0.2, hari: 0.6, rating: 0.2 },
  kualitas: { harga: 0.15, hari: 0.15, rating: 0.7 },
};

/**
 * Mengurutkan paket jasa atau pelamar brief memakai mesin SAW secara diam-diam di belakang layar
 * tanpa menampilkan istilah teknis matriks/bobot kepada pengguna UMKM.
 */
export function rankJasaSmart<T extends SmartSortableItem>(
  items: T[],
  priority: SmartPriority = "seimbang"
): SmartRankedItem<T>[] {
  if (items.length === 0) return [];

  const w = PRIORITY_WEIGHTS[priority] ?? PRIORITY_WEIGHTS.seimbang;

  const criteria: SawCriterion[] = [
    {
      id: "harga",
      label: "Harga Jasa",
      plainDescription: "Semakin terjangkau semakin baik",
      direction: "cost",
      weight: w.harga,
      unit: "Rp",
    },
    {
      id: "hari",
      label: "Estimasi Pengerjaan",
      plainDescription: "Semakin cepat selesai semakin baik",
      direction: "cost",
      weight: w.hari,
      unit: "hari",
    },
    {
      id: "rating",
      label: "Rating Kreator",
      plainDescription: "Semakin tinggi ulasan semakin baik",
      direction: "benefit",
      weight: w.rating,
      unit: "bintang",
    },
  ];

  const alternatives: SawAlternative<T>[] = items.map((item) => ({
    id: item.id,
    name: item.label,
    eligible: true,
    values: {
      harga: Math.max(1, item.harga),
      hari: Math.max(1, item.estimasiHari),
      rating: Math.max(0.1, item.rating || 4.5),
    },
    meta: item,
  }));

  const result = evaluateSaw(alternatives, criteria);

  return result.ranked.map((entry) => ({
    item: entry.alternative.meta,
    rank: entry.rank,
    scorePercent: Math.round(entry.score * 100),
  }));
}
