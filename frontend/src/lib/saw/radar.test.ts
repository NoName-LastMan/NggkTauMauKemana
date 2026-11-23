import { describe, expect, it } from "vitest";
import { evaluateSaw, type SawAlternative, type SawCriterion } from "./engine";
import {
  buildHeadToHeadRows,
  computeRadarGridPolygon,
  computeRadarPoints,
} from "./radar";

const criteria: SawCriterion[] = [
  { id: "harga", label: "Tarif", plainDescription: "", direction: "cost", weight: 40, unit: "Rp" },
  { id: "rating", label: "Ulasan", plainDescription: "", direction: "benefit", weight: 35 },
  { id: "kesesuaian", label: "Gaya Karya", plainDescription: "", direction: "benefit", weight: 25 },
];

const alternatives: SawAlternative[] = [
  { id: "a", name: "Studio A", eligible: true, values: { harga: 150000, rating: 4.5, kesesuaian: 4 }, meta: {} },
  { id: "b", name: "Studio B", eligible: true, values: { harga: 220000, rating: 4.9, kesesuaian: 5 }, meta: {} },
];

describe("SAW radar geometry & head-to-head comparison", () => {
  it("places first axis directly at top center and clamps normalized values", () => {
    const pts = computeRadarPoints(
      [
        { criterionId: "harga", label: "Tarif", normalizedValue: 1, rawValue: 150000 },
        { criterionId: "rating", label: "Ulasan", normalizedValue: 0.5, rawValue: 4.5 },
        { criterionId: "kesesuaian", label: "Gaya", normalizedValue: 0, rawValue: 1 },
      ],
      120,
      120,
      80,
      100
    );

    expect(pts).toHaveLength(3);
    expect(pts[0].x).toBe(120);
    expect(pts[0].y).toBe(40);
    // Zero is clamped to 0.06 so polygon remains visible
    expect(pts[2].normalizedValue).toBe(0.06);
  });

  it("builds valid SVG grid polygon strings", () => {
    const poly = computeRadarGridPolygon(3, 100, 100, 50);
    expect(poly.split(" ")).toHaveLength(3);
  });

  it("identifies per-criterion winner accurately between #1 and #2", () => {
    const res = evaluateSaw(alternatives, criteria);
    const rows = buildHeadToHeadRows(res.ranked[0], res.ranked[1], criteria);
    const hargaRow = rows.find((r) => r.criterionId === "harga");
    const ratingRow = rows.find((r) => r.criterionId === "rating");
    expect(hargaRow?.winner).toBe(res.ranked[0].alternative.id === "a" ? "primary" : "challenger");
    expect(ratingRow?.winner).toBe(res.ranked[0].alternative.id === "b" ? "primary" : "challenger");
  });
});

