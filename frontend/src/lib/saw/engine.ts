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
      throw new Error(`Bobot kriteria "${c.label}" tidak boleh bernilai negatif.`);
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

export interface SawTippingPoint {
  criterionId: string;
  criterionLabel: string;
  fromPercent: number;
  toPercent: number;
  targetWeights: Record<string, number>;
  newWinnerId: string;
  newWinnerName: string;
}

export interface SawSensitivityResult {
  stabilityPercent: number;
  status: "STABIL" | "CUKUP_STABIL" | "SENSITIF";
  scoreGap: number;
  scenariosTested: number;
  winnerHeldCount: number;
  tippingPoint: SawTippingPoint | null;
}

/**
 * Mengukur ketahanan peringkat #1 terhadap variasi bobot ±15% dan mencari
 * titik balik (tipping point) terkecil yang menukar posisi pemenang.
 */
export function analyzeSawSensitivity<T = Record<string, unknown>>(
  alternatives: SawAlternative<T>[],
  criteria: SawCriterion[]
): SawSensitivityResult {
  const base = evaluateSaw(alternatives, criteria);
  if (base.ranked.length < 2) {
    return {
      stabilityPercent: 100,
      status: "STABIL",
      scoreGap: base.ranked[0]?.score ?? 0,
      scenariosTested: 0,
      winnerHeldCount: 0,
      tippingPoint: null,
    };
  }

  const baseTop = base.ranked[0];
  const baseRunnerUp = base.ranked[1];
  const scoreGap = baseTop.score - baseRunnerUp.score;
  const deltas = [-0.15, -0.1, -0.05, 0.05, 0.1, 0.15];

  let scenariosTested = 0;
  let winnerHeldCount = 0;

  for (const target of base.normalizedCriteria) {
    for (const delta of deltas) {
      const nextWeight = Math.max(0.01, target.normalizedWeight + delta);
      const perturbed: SawCriterion[] = base.normalizedCriteria.map((c) => ({
        ...c,
        weight: c.id === target.id ? nextWeight : c.normalizedWeight,
      }));
      const res = evaluateSaw(alternatives, perturbed);
      scenariosTested++;
      if (res.ranked[0]?.alternative.id === baseTop.alternative.id) {
        winnerHeldCount++;
      }
    }
  }

  const stabilityPercent =
    scenariosTested > 0 ? Math.round((winnerHeldCount / scenariosTested) * 100) : 100;
  const status: SawSensitivityResult["status"] =
    stabilityPercent >= 80 ? "STABIL" : stabilityPercent >= 50 ? "CUKUP_STABIL" : "SENSITIF";

  // Cari titik balik terkecil (1 kriteria dinaikkan bobotnya hingga #1 bergeser)
  let bestTip: SawTippingPoint | null = null;
  let smallestShift = Infinity;

  for (const target of base.normalizedCriteria) {
    const topVal =
      baseTop.breakdown.find((b) => b.criterionId === target.id)?.normalizedValue ?? 0;
    const anyChallengerHigher = base.ranked
      .slice(1)
      .some(
        (r) =>
          (r.breakdown.find((b) => b.criterionId === target.id)?.normalizedValue ?? 0) >
          topVal + 1e-9
      );
    if (!anyChallengerHigher) continue;

    const basePct = Math.round(target.normalizedWeight * 100);
    const otherWeightSum = base.normalizedCriteria.reduce(
      (sum, c) => (c.id === target.id ? sum : sum + c.normalizedWeight),
      0
    );

    for (let nextPct = Math.min(98, basePct + 2); nextPct <= 98; nextPct += 2) {
      const targetWeights: Record<string, number> = {};
      const remainPct = 100 - nextPct;

      for (const c of base.normalizedCriteria) {
        if (c.id === target.id) {
          targetWeights[c.id] = nextPct;
        } else if (otherWeightSum > 0) {
          targetWeights[c.id] = Math.max(
            0,
            Math.round((c.normalizedWeight / otherWeightSum) * remainPct)
          );
        } else {
          targetWeights[c.id] = Math.round(
            remainPct / Math.max(1, base.normalizedCriteria.length - 1)
          );
        }
      }

      const trialCriteria: SawCriterion[] = base.normalizedCriteria.map((c) => ({
        ...c,
        weight: targetWeights[c.id] ?? 0,
      }));
      const trialEval = evaluateSaw(alternatives, trialCriteria);
      const trialTop = trialEval.ranked[0];

      if (trialTop && trialTop.alternative.id !== baseTop.alternative.id) {
        const shift = nextPct - basePct;
        if (shift < smallestShift) {
          smallestShift = shift;
          bestTip = {
            criterionId: target.id,
            criterionLabel: target.label,
            fromPercent: basePct,
            toPercent: nextPct,
            targetWeights,
            newWinnerId: trialTop.alternative.id,
            newWinnerName: trialTop.alternative.name,
          };
        }
        break;
      }
    }
  }

  return {
    stabilityPercent,
    status,
    scoreGap,
    scenariosTested,
    winnerHeldCount,
    tippingPoint: bestTip,
  };
}

export interface StockFinancialOption extends StockScenarioOption {
  modalBelanja: number;
  estimasiOmzet: number;
  estimasiLabaKotor: number;
  risikoSisaRupiah: number;
}

/**
 * Menghitung dampak finansial (Modal HPP, Potensi Laba Kotor, Risiko Nilai Sisa)
 * untuk tiap skenario estimasi stok harian.
 */
export function estimateStockFinancials(
  options: StockScenarioOption[],
  estimatedDemand: number,
  currentStock: number,
  hppPerUnit: number,
  sellPricePerUnit: number
): StockFinancialOption[] {
  const safeHpp = Number.isFinite(hppPerUnit) && hppPerUnit > 0 ? hppPerUnit : 0;
  const safePrice =
    Number.isFinite(sellPricePerUnit) && sellPricePerUnit > 0 ? sellPricePerUnit : 0;
  const unitMargin = safePrice - safeHpp;
  const downsideDemand = Math.round(Math.max(0, estimatedDemand) * 0.85);

  return options.map((opt) => {
    const totalAvailable = Math.max(0, currentStock) + opt.units;
    const expectedSold = Math.min(totalAvailable, Math.max(0, estimatedDemand));
    const downsideLeftover = Math.max(0, totalAvailable - downsideDemand);

    return {
      ...opt,
      modalBelanja: Math.round(opt.units * safeHpp),
      estimasiOmzet: Math.round(expectedSold * safePrice),
      estimasiLabaKotor: Math.round(expectedSold * unitMargin),
      risikoSisaRupiah: Math.round(downsideLeftover * safeHpp),
    };
  });
}

