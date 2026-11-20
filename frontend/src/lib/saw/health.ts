export type OutcomeStatus =
  | "SESUAI_HARAPAN"
  | "TERLAMBAT"
  | "KUALITAS_KURANG"
  | "BATAL";

export interface DecisionOutcome {
  source: "HISTORI_KERJA" | "EVALUASI_SUPPLIER";
  status: OutcomeStatus;
  rating: number;
  catatan?: string | null;
}

export interface DecisionAuditInput {
  id: string;
  jenis: "KREATOR" | "SUPPLIER";
  berbedaDariSaran: boolean;
  alasan: string | null;
  bobotDipakai: Array<{ nama: string; persen: number }>;
  outcome?: DecisionOutcome | null;
}

export interface CriterionAverage {
  id: string;
  label: string;
  avgPercent: number;
}

export interface DecisionBiasFinding {
  id: string;
  severity: "warning" | "info";
  jenis: "KREATOR" | "SUPPLIER" | "UMUM";
  title: string;
  detail: string;
}

export interface OutcomeGroupStats {
  count: number;
  successCount: number;
  avgRating: number;
}

export interface DecisionHealthReport {
  overallScore: number;
  status: "SEHAT" | "PERLU_KALIBRASI" | "BERISIKO" | "BELUM_CUKUP_DATA";
  totalDecisions: number;
  evaluatedCount: number;
  overrideCount: number;
  subScores: {
    keseimbanganBobot: number;
    disiplinAudit: number;
    efektivitasHasil: number | null;
  };
  profiles: {
    kreator: {
      count: number;
      averages: CriterionAverage[];
      calibratedWeights: Record<string, number>;
    };
    supplier: {
      count: number;
      averages: CriterionAverage[];
      calibratedWeights: Record<string, number>;
    };
  };
  outcomeComparison: {
    followedTop: OutcomeGroupStats;
    ownerAdjusted: OutcomeGroupStats;
  };
  findings: DecisionBiasFinding[];
}

const KREATOR_CRITERIA: Array<{ id: string; label: string; fallback: number }> = [
  { id: "harga", label: "Harga Jasa", fallback: 40 },
  { id: "rating", label: "Rating Histori", fallback: 35 },
  { id: "kesesuaian", label: "Kesesuaian Portofolio", fallback: 25 },
];

const SUPPLIER_CRITERIA: Array<{ id: string; label: string; fallback: number }> = [
  { id: "harga", label: "Harga Satuan", fallback: 40 },
  { id: "kualitas", label: "Kualitas Bahan", fallback: 35 },
  { id: "waktu", label: "Waktu Kirim", fallback: 25 },
];

export function canonicalCriterionId(jenis: "KREATOR" | "SUPPLIER", rawName: string): string | null {
  const k = rawName.toLowerCase().trim();
  if (k.includes("harga")) return "harga";
  if (jenis === "KREATOR") {
    if (k.includes("rating")) return "rating";
    if (k.includes("sesuai") || k.includes("portofolio") || k.includes("lokasi")) {
      return "kesesuaian";
    }
    return null;
  }
  if (k.includes("kualitas") || k.includes("mutu")) return "kualitas";
  if (k.includes("waktu") || k.includes("kirim")) return "waktu";
  return null;
}

function normalizeToExactHundred(
  raw: Record<string, number>,
  keys: string[]
): Record<string, number> {
  const safeVals = keys.map((k) => Math.max(5, Number(raw[k] ?? 0)));
  const total = safeVals.reduce((acc, v) => acc + v, 0);
  if (total <= 0) {
    const even = Math.floor(100 / keys.length);
    const out: Record<string, number> = {};
    keys.forEach((k, idx) => {
      out[k] = idx === 0 ? 100 - even * (keys.length - 1) : even;
    });
    return out;
  }

  const scaled = safeVals.map((v) => (v / total) * 100);
  const rounded = scaled.map((v) => Math.round(v));
  const diff = 100 - rounded.reduce((acc, v) => acc + v, 0);
  if (diff !== 0) {
    // Adjust largest bucket so total is strictly 100
    let maxIdx = 0;
    for (let i = 1; i < rounded.length; i++) {
      if (rounded[i] > rounded[maxIdx]) maxIdx = i;
    }
    rounded[maxIdx] = Math.max(5, rounded[maxIdx] + diff);
  }

  const out: Record<string, number> = {};
  keys.forEach((k, idx) => {
    out[k] = rounded[idx];
  });
  return out;
}

function computeGroupProfile(
  jenis: "KREATOR" | "SUPPLIER",
  groupItems: DecisionAuditInput[]
): {
  count: number;
  averages: CriterionAverage[];
  calibratedWeights: Record<string, number>;
  extremeSingleCount: number;
} {
  const defs = jenis === "KREATOR" ? KREATOR_CRITERIA : SUPPLIER_CRITERIA;
  const keys = defs.map((d) => d.id);
  const sums: Record<string, number> = {};
  keys.forEach((k) => {
    sums[k] = 0;
  });

  let validSamples = 0;
  let extremeSingleCount = 0;

  for (const item of groupItems) {
    const bucket: Record<string, number> = {};
    let rowSum = 0;
    for (const b of item.bobotDipakai) {
      const cid = canonicalCriterionId(jenis, b.nama);
      if (!cid || !Number.isFinite(b.persen) || b.persen < 0) continue;
      bucket[cid] = (bucket[cid] ?? 0) + b.persen;
      rowSum += b.persen;
    }
    if (rowSum <= 0) continue;
    validSamples++;
    let hasExtreme = false;
    for (const k of keys) {
      const pct = ((bucket[k] ?? 0) / rowSum) * 100;
      sums[k] += pct;
      if (pct >= 62 || pct <= 12) hasExtreme = true;
    }
    if (hasExtreme) extremeSingleCount++;
  }

  const averages: CriterionAverage[] = defs.map((d) => ({
    id: d.id,
    label: d.label,
    avgPercent: validSamples > 0 ? Math.round(sums[d.id] / validSamples) : 0,
  }));

  // Compute outcome-aware calibrated weights
  const baseCal: Record<string, number> = {};
  for (const d of defs) {
    const avg = validSamples > 0 ? sums[d.id] / validSamples : d.fallback;
    // Gently pull extreme averages toward healthy operating corridor (22%..45%)
    baseCal[d.id] = Math.min(45, Math.max(22, Math.round(avg)));
  }

  if (jenis === "SUPPLIER") {
    const lateCount = groupItems.filter((i) => i.outcome?.status === "TERLAMBAT").length;
    const lowQualCount = groupItems.filter((i) => i.outcome?.status === "KUALITAS_KURANG").length;
    if (lateCount > 0) {
      baseCal.waktu = Math.min(40, Math.max(baseCal.waktu + 10, 30));
      baseCal.harga = Math.max(25, baseCal.harga - 8);
    }
    if (lowQualCount > 0) {
      baseCal.kualitas = Math.min(45, Math.max(baseCal.kualitas + 10, 38));
      baseCal.harga = Math.max(25, baseCal.harga - 8);
    }
  } else {
    const weakCreatorOutcomes = groupItems.filter(
      (i) => i.outcome && (i.outcome.status === "BATAL" || (i.outcome.rating > 0 && i.outcome.rating <= 3))
    ).length;
    if (weakCreatorOutcomes > 0) {
      baseCal.rating = Math.min(45, Math.max(baseCal.rating + 8, 38));
      baseCal.kesesuaian = Math.min(40, Math.max(baseCal.kesesuaian + 6, 32));
      baseCal.harga = Math.max(20, baseCal.harga - 10);
    }
  }

  return {
    count: validSamples,
    averages,
    calibratedWeights: normalizeToExactHundred(baseCal, keys),
    extremeSingleCount,
  };
}

function summarizeOutcomes(group: DecisionAuditInput[]): OutcomeGroupStats {
  const evaluated = group.filter((i) => Boolean(i.outcome));
  if (evaluated.length === 0) {
    return { count: 0, successCount: 0, avgRating: 0 };
  }
  const successCount = evaluated.filter((i) => i.outcome?.status === "SESUAI_HARAPAN").length;
  const rated = evaluated.filter((i) => (i.outcome?.rating ?? 0) > 0);
  const avgRating =
    rated.length > 0
      ? Number(
          (rated.reduce((acc, i) => acc + (i.outcome?.rating ?? 0), 0) / rated.length).toFixed(1)
        )
      : 0;
  return { count: evaluated.length, successCount, avgRating };
}

export function analyzeDecisionHealth(items: DecisionAuditInput[]): DecisionHealthReport {
  const kreatorItems = items.filter((i) => i.jenis === "KREATOR");
  const supplierItems = items.filter((i) => i.jenis === "SUPPLIER");

  const kreatorProfile = computeGroupProfile("KREATOR", kreatorItems);
  const supplierProfile = computeGroupProfile("SUPPLIER", supplierItems);

  const totalDecisions = items.length;
  const evaluatedItems = items.filter((i) => Boolean(i.outcome));
  const overrideItems = items.filter((i) => i.berbedaDariSaran);

  const outcomeComparison = {
    followedTop: summarizeOutcomes(items.filter((i) => !i.berbedaDariSaran)),
    ownerAdjusted: summarizeOutcomes(overrideItems),
  };

  if (totalDecisions === 0) {
    return {
      overallScore: 0,
      status: "BELUM_CUKUP_DATA",
      totalDecisions: 0,
      evaluatedCount: 0,
      overrideCount: 0,
      subScores: {
        keseimbanganBobot: 0,
        disiplinAudit: 0,
        efektivitasHasil: null,
      },
      profiles: {
        kreator: {
          count: 0,
          averages: kreatorProfile.averages,
          calibratedWeights: kreatorProfile.calibratedWeights,
        },
        supplier: {
          count: 0,
          averages: supplierProfile.averages,
          calibratedWeights: supplierProfile.calibratedWeights,
        },
      },
      outcomeComparison,
      findings: [],
    };
  }

  const findings: DecisionBiasFinding[] = [];
  let balancePenalty = 0;

  const inspectGroup = (
    jenis: "KREATOR" | "SUPPLIER",
    profile: ReturnType<typeof computeGroupProfile>,
    groupItems: DecisionAuditInput[]
  ) => {
    if (profile.count === 0) return;

    const lateCount = groupItems.filter((i) => i.outcome?.status === "TERLAMBAT").length;
    const lowQualCount = groupItems.filter((i) => i.outcome?.status === "KUALITAS_KURANG").length;

    for (const avg of profile.averages) {
      if (avg.avgPercent >= 52) {
        balancePenalty += Math.min(28, (avg.avgPercent - 48) * 1.6);
        findings.push({
          id: `${jenis}-dom-${avg.id}`,
          severity: "warning",
          jenis,
          title: `Kriteria ${avg.label} terlalu mendominasi (${avg.avgPercent}%)`,
          detail: `Rata-rata bobot ${avg.label} pada keputusan ${jenis === "SUPPLIER" ? "supplier" : "kreator"} melewati ambang sehat 50%, sehingga kriteria lain kurang berpengaruh pada peringkat.`,
        });
      } else if (avg.avgPercent > 0 && avg.avgPercent <= 18) {
        balancePenalty += Math.min(22, (20 - avg.avgPercent) * 1.8);
        const correlatedLate = jenis === "SUPPLIER" && avg.id === "waktu" && lateCount > 0;
        const correlatedQual = jenis === "SUPPLIER" && avg.id === "kualitas" && lowQualCount > 0;
        findings.push({
          id: `${jenis}-low-${avg.id}`,
          severity: "warning",
          jenis,
          title: correlatedLate
            ? `Bobot ${avg.label} rendah (${avg.avgPercent}%) berkorelasi dengan keterlambatan`
            : correlatedQual
              ? `Bobot ${avg.label} rendah (${avg.avgPercent}%) berkorelasi dengan keluhan mutu`
              : `Kriteria ${avg.label} sering terabaikan (${avg.avgPercent}%)`,
          detail: correlatedLate
            ? `Tercatat ${lateCount} pengiriman supplier terlambat saat bobot ${avg.label} dipasang rendah. Pertimbangkan menaikkan bobot ke ${profile.calibratedWeights.waktu}%.`
            : correlatedQual
              ? `Tercatat ${lowQualCount} pengiriman supplier bermasalah mutu. Naikkan bobot ${avg.label} ke ${profile.calibratedWeights.kualitas}% pada evaluasi berikutnya.`
              : `Rata-rata bobot ${avg.label} di bawah 20% dapat membuat risiko operasional tersembunyi dari peringkat teratas.`,
        });
      }
    }

    if (profile.extremeSingleCount > 0 && findings.filter((f) => f.jenis === jenis).length === 0) {
      balancePenalty += Math.min(18, profile.extremeSingleCount * 10);
      findings.push({
        id: `${jenis}-skew`,
        severity: "info",
        jenis,
        title: `${profile.extremeSingleCount} keputusan ${jenis === "SUPPLIER" ? "supplier" : "kreator"} memakai bobot ekstrem`,
        detail:
          "Salah satu kriteria pernah diberi bobot ≥62% atau ≤12%. Gunakan tombol kalibrasi untuk menjaga keseimbangan multi-kriteria.",
      });
    }

    if (jenis === "SUPPLIER" && lateCount > 0 && !findings.some((f) => f.id === "SUPPLIER-low-waktu")) {
      balancePenalty += 10;
      findings.push({
        id: "SUPPLIER-late-signal",
        severity: "warning",
        jenis: "SUPPLIER",
        title: `${lateCount} pengadaan supplier tercatat terlambat`,
        detail: `Kalibrasi SAW menyarankan menaikkan bobot Waktu Kirim menjadi ${profile.calibratedWeights.waktu}% agar pemasok yang tepat waktu diprioritaskan.`,
      });
    }
  };

  inspectGroup("KREATOR", kreatorProfile, kreatorItems);
  inspectGroup("SUPPLIER", supplierProfile, supplierItems);

  const keseimbanganBobot = Math.max(20, Math.min(100, Math.round(100 - balancePenalty)));

  // Audit discipline: well-documented overrides + outcome recording rate
  const wellDocumentedOverrides = overrideItems.filter(
    (i) => (i.alasan?.trim().length ?? 0) >= 15
  ).length;
  const overrideDocRate =
    overrideItems.length > 0 ? (wellDocumentedOverrides / overrideItems.length) * 100 : 100;
  const evaluationCoverageRate = (evaluatedItems.length / totalDecisions) * 100;
  const disiplinAudit = Math.round(overrideDocRate * 0.6 + evaluationCoverageRate * 0.4);

  if (evaluatedItems.length < totalDecisions) {
    const missing = totalDecisions - evaluatedItems.length;
    findings.push({
      id: "missing-outcomes",
      severity: "info",
      jenis: "UMUM",
      title: `${missing} keputusan belum memiliki catatan hasil nyata`,
      detail:
        "Catat hasil pengiriman supplier atau penyelesaian proyek kreator agar audit Decision Health semakin akurat.",
    });
  }

  let efektivitasHasil: number | null = null;
  if (evaluatedItems.length > 0) {
    const successRate =
      evaluatedItems.filter((i) => i.outcome?.status === "SESUAI_HARAPAN").length /
      evaluatedItems.length;
    const rated = evaluatedItems.filter((i) => (i.outcome?.rating ?? 0) > 0);
    const avgRatingRatio =
      rated.length > 0
        ? rated.reduce((acc, i) => acc + (i.outcome?.rating ?? 0), 0) / (rated.length * 5)
        : successRate;
    efektivitasHasil = Math.round(avgRatingRatio * 60 + successRate * 40);
  }

  const overallScore =
    efektivitasHasil !== null
      ? Math.round(keseimbanganBobot * 0.35 + disiplinAudit * 0.25 + efektivitasHasil * 0.4)
      : Math.round(keseimbanganBobot * 0.55 + disiplinAudit * 0.45);

  const status: DecisionHealthReport["status"] =
    overallScore >= 80 ? "SEHAT" : overallScore >= 55 ? "PERLU_KALIBRASI" : "BERISIKO";

  return {
    overallScore,
    status,
    totalDecisions,
    evaluatedCount: evaluatedItems.length,
    overrideCount: overrideItems.length,
    subScores: {
      keseimbanganBobot,
      disiplinAudit,
      efektivitasHasil,
    },
    profiles: {
      kreator: {
        count: kreatorProfile.count,
        averages: kreatorProfile.averages,
        calibratedWeights: kreatorProfile.calibratedWeights,
      },
      supplier: {
        count: supplierProfile.count,
        averages: supplierProfile.averages,
        calibratedWeights: supplierProfile.calibratedWeights,
      },
    },
    outcomeComparison,
    findings,
  };
}

export function buildCalibrationQuery(weights: Record<string, number>): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(weights)) {
    if (Number.isFinite(v) && v >= 0) {
      params.set(`w_${k}`, String(Math.round(v)));
    }
  }
  params.set("kalibrasi", "1");
  return params.toString();
}

export function parseCalibratedWeightsFromParams(
  params: URLSearchParams | Record<string, string | string[] | undefined>,
  criterionIds: string[]
): Record<string, number> | null {
  const out: Record<string, number> = {};
  let found = 0;
  let sum = 0;

  for (const id of criterionIds) {
    const key = `w_${id}`;
    const raw =
      params instanceof URLSearchParams
        ? params.get(key)
        : Array.isArray(params[key])
          ? params[key][0]
          : params[key];
    if (raw === null || raw === undefined || raw === "") continue;
    const num = Number(raw);
    if (Number.isFinite(num) && num >= 0 && num <= 100) {
      out[id] = Math.round(num);
      found++;
      sum += out[id];
    }
  }

  if (found < 2 || sum <= 0) return null;
  return out;
}

