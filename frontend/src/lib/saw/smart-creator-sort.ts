import type { ApiKreator } from "@/lib/api-client";
import {
  evaluateSaw,
  type SawAlternative,
  type SawCriterion,
  type SawEvaluationResult,
} from "./engine";

export type SmartCreatorPriority = "seimbang" | "hemat" | "cepat" | "kualitas";

export const CREATOR_SAW_PRESETS: Record<
  SmartCreatorPriority,
  { label: string; weights: { harga: number; estimasi: number; rating: number } }
> = {
  seimbang: {
    label: "Seimbang",
    weights: { harga: 0.35, estimasi: 0.25, rating: 0.4 },
  },
  hemat: {
    label: "Paling Hemat",
    weights: { harga: 0.65, estimasi: 0.15, rating: 0.2 },
  },
  cepat: {
    label: "Paling Cepat",
    weights: { harga: 0.2, estimasi: 0.6, rating: 0.2 },
  },
  kualitas: {
    label: "Rating Tertinggi",
    weights: { harga: 0.1, estimasi: 0.1, rating: 0.8 },
  },
};

export interface RankedCreatorEntry {
  kreator: ApiKreator;
  rank: number;
  scorePercent: number;
  advantageReason: string;
}

export interface SmartCreatorRankingOutput {
  entries: RankedCreatorEntry[];
  criteria: SawCriterion[];
  evaluation: SawEvaluationResult<ApiKreator>;
  topThreeEvaluation: SawEvaluationResult<ApiKreator>;
}

export function buildCreatorSawCriteria(priority: SmartCreatorPriority): SawCriterion[] {
  const preset = CREATOR_SAW_PRESETS[priority] ?? CREATOR_SAW_PRESETS.seimbang;
  return [
    {
      id: "harga",
      label: "Tarif Mulai",
      plainDescription: "Tarif awal studio kreator (semakin hemat semakin tinggi nilai).",
      direction: "cost",
      weight: preset.weights.harga,
      unit: "Rp",
    },
    {
      id: "estimasi",
      label: "Waktu Selesai",
      plainDescription: "Estimasi hari pengerjaan (semakin cepat semakin tinggi nilai).",
      direction: "cost",
      weight: preset.weights.estimasi,
      unit: "hari",
    },
    {
      id: "rating",
      label: "Rating Histori",
      plainDescription: "Rata-rata penilaian hasil kerja sama tercatat dengan UMKM.",
      direction: "benefit",
      weight: preset.weights.rating,
    },
  ];
}

export function rankCreatorsSmart(
  creators: ApiKreator[],
  priority: SmartCreatorPriority = "seimbang"
): SmartCreatorRankingOutput {
  const criteria = buildCreatorSawCriteria(priority);

  const alternatives: SawAlternative<ApiKreator>[] = creators.map((k) => ({
    id: k.id,
    name: k.namaStudio,
    eligible: true,
    values: {
      harga: Math.max(1, k.hargaMulai || 150000),
      estimasi: Math.max(1, k.estimasiHari || 3),
      rating: Math.max(0, k.ratingHistori ?? 4.5),
    },
    meta: k,
  }));

  const evaluation = evaluateSaw(alternatives, criteria);
  const extremes = evaluation.columnExtremes;

  const entries: RankedCreatorEntry[] = evaluation.ranked.map((row) => {
    const k = row.alternative.meta;
    const isCheapest =
      extremes.harga && Math.abs((k.hargaMulai || 0) - extremes.harga.min) < 1e-3;
    const isFastest =
      extremes.estimasi && Math.abs((k.estimasiHari || 0) - extremes.estimasi.min) < 1e-3;
    const isTopRated =
      extremes.rating && Math.abs((k.ratingHistori ?? 0) - extremes.rating.max) < 1e-3;

    let advantageReason = "Keseimbangan tarif, kecepatan, dan reputasi";
    if (priority === "hemat" && isCheapest) {
      advantageReason = "Unggul pada tarif mulai paling hemat";
    } else if (priority === "cepat" && isFastest) {
      advantageReason = `Estimasi tercepat (${k.estimasiHari} hari kerja)`;
    } else if (priority === "kualitas" && isTopRated) {
      advantageReason = `Rating histori tertinggi (${k.ratingHistori.toFixed(1)}/5.0)`;
    } else if (isCheapest && isFastest) {
      advantageReason = "Tarif paling hemat sekaligus pengerjaan tercepat";
    } else if (isTopRated) {
      advantageReason = `Reputasi tertinggi (${k.ratingHistori.toFixed(1)}/5.0)`;
    } else if (isCheapest) {
      advantageReason = "Tarif mulai paling terjangkau di pilihan ini";
    } else if (isFastest) {
      advantageReason = `Waktu pengerjaan tercepat (${k.estimasiHari} hari)`;
    }

    return {
      kreator: k,
      rank: row.rank,
      scorePercent: Math.round(row.score * 100),
      advantageReason,
    };
  });

  const topThreeAlts = evaluation.ranked.slice(0, 3).map((r) => r.alternative);
  const topThreeEvaluation = evaluateSaw(topThreeAlts, criteria);

  return {
    entries,
    criteria,
    evaluation,
    topThreeEvaluation,
  };
}
