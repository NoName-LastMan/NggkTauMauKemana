import type { SawCriterion, SawRankedAlternative } from "./engine";

export interface RadarPoint {
  x: number;
  y: number;
  labelX: number;
  labelY: number;
  angleRad: number;
  criterionId: string;
  label: string;
  normalizedValue: number;
  rawValue: number;
}

/**
 * Computes SVG polygon coordinates for a multi-axis SAW radar chart centered at (cx, cy).
 * Axis 0 starts straight up (-90 degrees) and proceeds clockwise.
 */
export function computeRadarPoints(
  values: Array<{ criterionId: string; label: string; normalizedValue: number; rawValue: number }>,
  cx: number,
  cy: number,
  radius: number,
  labelRadius: number
): RadarPoint[] {
  const count = Math.max(values.length, 3);
  return values.map((item, idx) => {
    const angleRad = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
    const clamped = Math.max(0.06, Math.min(1, Number.isFinite(item.normalizedValue) ? item.normalizedValue : 0));
    const r = clamped * radius;
    return {
      x: Number((cx + r * Math.cos(angleRad)).toFixed(2)),
      y: Number((cy + r * Math.sin(angleRad)).toFixed(2)),
      labelX: Number((cx + labelRadius * Math.cos(angleRad)).toFixed(2)),
      labelY: Number((cy + labelRadius * Math.sin(angleRad)).toFixed(2)),
      angleRad,
      criterionId: item.criterionId,
      label: item.label,
      normalizedValue: clamped,
      rawValue: item.rawValue,
    };
  });
}

/**
 * Computes concentric regular polygon ring paths for the radar background grid.
 */
export function computeRadarGridPolygon(
  axisCount: number,
  cx: number,
  cy: number,
  radius: number
): string {
  const count = Math.max(axisCount, 3);
  const pts: string[] = [];
  for (let i = 0; i < count; i++) {
    const angleRad = -Math.PI / 2 + (i * 2 * Math.PI) / count;
    const x = (cx + radius * Math.cos(angleRad)).toFixed(2);
    const y = (cy + radius * Math.sin(angleRad)).toFixed(2);
    pts.push(`${x},${y}`);
  }
  return pts.join(" ");
}

export function buildHeadToHeadRows<T>(
  primary: SawRankedAlternative<T>,
  challenger: SawRankedAlternative<T>,
  criteria: SawCriterion[]
) {
  return criteria.map((crit) => {
    const b1 = primary.breakdown.find((b) => b.criterionId === crit.id);
    const b2 = challenger.breakdown.find((b) => b.criterionId === crit.id);
    const r1 = b1?.normalizedValue ?? 0;
    const r2 = b2?.normalizedValue ?? 0;
    const winner: "primary" | "challenger" | "tie" =
      Math.abs(r1 - r2) < 1e-4 ? "tie" : r1 > r2 ? "primary" : "challenger";
    return {
      criterionId: crit.id,
      label: crit.label,
      direction: crit.direction,
      unit: crit.unit,
      primaryRaw: b1?.rawValue ?? 0,
      challengerRaw: b2?.rawValue ?? 0,
      primaryNorm: r1,
      challengerNorm: r2,
      primaryContrib: b1?.contribution ?? 0,
      challengerContrib: b2?.contribution ?? 0,
      winner,
    };
  });
}

