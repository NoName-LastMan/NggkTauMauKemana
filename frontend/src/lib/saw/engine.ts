export type CriterionDirection = "benefit" | "cost";

export interface SawCriterion {
  id: string;
  label: string;
  /** Plain-language explanation for non-technical UMKM users (NFR-04). */
  plainDescription: string;
  /** Benefit: higher is better. Cost: lower is better (BR-03). */
  direction: CriterionDirection;
  /** Non-negative user input weight; auto-normalized to sum = 1 (FR-34). */
  weight: number;
  unit?: string;
}

export interface SawAlternative<T = Record<string, unknown>> {
  id: string;
  name: string;
  /** BR-01: Mandatory threshold eligibility (category, deadline capacity, etc.). */
  eligible: boolean;
  /** Clear Indonesian explanation when excluded by BR-01 before scoring (UT-03). */
  ineligibleReason?: string;
  /** Raw metric values keyed by SawCriterion.id. */
  values: Record<string, number>;
  meta: T;
}

export interface SawCriterionBreakdown {
  criterionId: string;
  label: string;
  direction: CriterionDirection;
  rawValue: number;
  normalizedValue: number; // r_ij in [0, 1]
  normalizedWeight: number; // w_j where sum(w_j) = 1
  contribution: number; // w_j * r_ij
  formulaText: string;
}

export interface SawRankedAlternative<T = Record<string, unknown>> {
  alternative: SawAlternative<T>;
  rank: number;
  score: number; // V_i = sum(w_j * r_ij)
  breakdown: SawCriterionBreakdown[];
}

export interface SawEvaluationResult<T = Record<string, unknown>> {
  /** Ranked eligible alternatives in descending score order (FR-31). */
  ranked: SawRankedAlternative<T>[];
  /** Alternatives excluded BEFORE scoring due to BR-01 / UT-03. */
  excluded: SawAlternative<T>[];
  /** Auto-normalized criteria weights whose sum equals 1 (FR-34). */
  normalizedCriteria: Array<SawCriterion & { normalizedWeight: number }>;
  /** True when caller weights did not sum to 1 and were auto-normalized. */
  weightsAutoNormalized: boolean;
  /** Raw total of supplied non-negative weights prior to normalization. */
  rawWeightSum: number;
  /** Column extremes used during normalization for full traceability (NFR-05). */
  columnExtremes: Record<string, { min: number; max: number }>;
}

/**
 * Normalizes criterion weights so all weights are non-negative and sum to 1 (BR-02, FR-34).
 * Falls back to equal weights when all input weights are zero.
 */
export function normalizeWeights(criteria: SawCriterion[]): {
  normalizedCriteria: Array<SawCriterion & { normalizedWeight: number }>;
  rawWeightSum: number;
  weightsAutoNormalized: boolean;
} {
  if (criteria.length === 0) {
    throw new Error("Minimal satu kriteria penilaian SAW diperlukan.");
  }

  for (const c of criteria) {
    if (!Number.isFinite(c.weight) || c.weight < 0) {
      throw new Error(`Bobot kriteria "${c.label}" tidak boleh negatif (BR-02).`);
    }
  }

  const rawWeightSum = criteria.reduce((acc, c) => acc + c.weight, 0);

  if (rawWeightSum === 0) {
    const equal = 1 / criteria.length;
    return {
      normalizedCriteria: criteria.map((c) => ({ ...c, normalizedWeight: equal })),
      rawWeightSum: 0,
      weightsAutoNormalized: true,
    };
  }

  const weightsAutoNormalized = Math.abs(rawWeightSum - 1) > 1e-6;
  return {
    normalizedCriteria: criteria.map((c) => ({
      ...c,
      normalizedWeight: c.weight / rawWeightSum,
    })),
    rawWeightSum,
    weightsAutoNormalized,
  };
}

/**
 * Executes the shared Simple Additive Weighting (SAW) decision engine (FR-30 through FR-34, BR-01 through BR-03).
 * Used identically by Pillar 2 (Creator Selection) and Pillar 3 (Supplier Selection) without logic duplication.
 */
export function evaluateSaw<T = Record<string, unknown>>(
  alternatives: SawAlternative<T>[],
  criteria: SawCriterion[]
): SawEvaluationResult<T> {
  const { normalizedCriteria, rawWeightSum, weightsAutoNormalized } = normalizeWeights(criteria);

  // BR-01 & UT-03: Exclude alternatives failing mandatory requirements BEFORE normalization/scoring.
  const eligible: SawAlternative<T>[] = [];
  const excluded: SawAlternative<T>[] = [];
  for (const alt of alternatives) {
    if (alt.eligible) {
      eligible.push(alt);
    } else {
      excluded.push(alt);
    }
  }

  const columnExtremes: Record<string, { min: number; max: number }> = {};

  if (eligible.length === 0) {
    return {
      ranked: [],
      excluded,
      normalizedCriteria,
      weightsAutoNormalized,
      rawWeightSum,
      columnExtremes,
    };
  }

  for (const criterion of normalizedCriteria) {
    const colValues = eligible.map((alt) => {
      const val = alt.values[criterion.id];
      if (!Number.isFinite(val)) {
        throw new Error(
          `Nilai kriteria "${criterion.label}" untuk "${alt.name}" tidak valid.`
        );
      }
      if (criterion.direction === "cost" && val <= 0) {
        throw new Error(
          `Nilai kriteria cost "${criterion.label}" untuk "${alt.name}" harus lebih besar dari 0.`
        );
      }
      if (criterion.direction === "benefit" && val < 0) {
        throw new Error(
          `Nilai kriteria benefit "${criterion.label}" untuk "${alt.name}" tidak boleh negatif.`
        );
      }
      return val;
    });

    columnExtremes[criterion.id] = {
      min: Math.min(...colValues),
      max: Math.max(...colValues),
    };
  }

  const scored = eligible.map((alternative) => {
    const breakdown: SawCriterionBreakdown[] = normalizedCriteria.map((criterion) => {
      const rawValue = alternative.values[criterion.id];
      const { min, max } = columnExtremes[criterion.id];

      // FR-30 & BR-03: Direction strictly follows criterion type (benefit: x/max, cost: min/x).
      let normalizedValue = 0;
      let formulaText = "";

      if (criterion.direction === "benefit") {
        normalizedValue = max === 0 ? 0 : rawValue / max;
        formulaText = max === 0 ? "0 / 0 = 0" : `${rawValue} / ${max} = ${normalizedValue.toFixed(4)}`;
      } else {
        normalizedValue = min / rawValue;
        formulaText = `${min} / ${rawValue} = ${normalizedValue.toFixed(4)}`;
      }

      const contribution = criterion.normalizedWeight * normalizedValue;

      return {
        criterionId: criterion.id,
        label: criterion.label,
        direction: criterion.direction,
        rawValue,
        normalizedValue,
        normalizedWeight: criterion.normalizedWeight,
        contribution,
        formulaText,
      };
    });

    // FR-31: V_i = sum(w_j * r_ij)
    const score = breakdown.reduce((acc, item) => acc + item.contribution, 0);

    return {
      alternative,
      rank: 0,
      score,
      breakdown,
    };
  });

  // Sort descending by SAW score; deterministic tie-breaker by name.
  scored.sort((a, b) => {
    const diff = b.score - a.score;
    if (Math.abs(diff) > 1e-12) return diff;
    return a.alternative.name.localeCompare(b.alternative.name, "id");
  });

  const ranked: SawRankedAlternative<T>[] = scored.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));

  return {
    ranked,
    excluded,
    normalizedCriteria,
    weightsAutoNormalized,
    rawWeightSum,
    columnExtremes,
  };
}

/**
 * Simple What-If daily stock estimator (FR-42, FR-43).
 */
export interface StockScenarioOption {
  id: "konservatif" | "rekomendasi" | "cadangan";
  label: string;
  units: number;
  projectedLeftover: number;
  stockoutRisk: "Rendah" | "Sedang" | "Tinggi";
  note: string;
}

export function estimateDailyStock(
  historicalDailyAverage: number,
  adjustmentFactor: number,
  currentStock = 0
): {
  estimatedDemand: number;
  options: StockScenarioOption[];
} {
  if (!Number.isFinite(historicalDailyAverage) || historicalDailyAverage < 0) {
    throw new Error("Rerata penjualan historis harus 0 atau lebih.");
  }
  if (!Number.isFinite(adjustmentFactor) || adjustmentFactor <= 0) {
    throw new Error("Faktor penyesuaian harus lebih besar dari 0.");
  }

  const estimatedDemand = Math.round(historicalDailyAverage * adjustmentFactor);
  const netNeeded = Math.max(0, estimatedDemand - currentStock);

  const conservative = Math.max(0, Math.round(netNeeded * 0.9));
  const recommended = netNeeded;
  const buffer = Math.round(netNeeded * 1.15);

  const makeOption = (
    id: StockScenarioOption["id"],
    label: string,
    prepareUnits: number,
    note: string
  ): StockScenarioOption => {
    const totalAvailable = currentStock + prepareUnits;
    const diff = totalAvailable - estimatedDemand;
    return {
      id,
      label,
      units: prepareUnits,
      projectedLeftover: diff,
      stockoutRisk: diff < 0 ? "Tinggi" : diff === 0 ? "Sedang" : "Rendah",
      note,
    };
  };

  return {
    estimatedDemand,
    options: [
      makeOption(
        "konservatif",
        "Opsi Konservatif (90%)",
        conservative,
        "Meminimalkan sisa bahan mudah rusak bila permintaan melambat."
      ),
      makeOption(
        "rekomendasi",
        "Opsi Rekomendasi (100%)",
        recommended,
        "Menutup tepat proyeksi permintaan harian sesuai faktor pilihan."
      ),
      makeOption(
        "cadangan",
        "Opsi Cadangan Aman (115%)",
        buffer,
        "Menjaga stok aman saat lonjakan pembeli mendadak."
      ),
    ],
  };
}

