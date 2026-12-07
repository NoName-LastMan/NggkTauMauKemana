import { describe, expect, it } from "vitest";
import { rankJasaSmart } from "./smart-sort";

const SAMPLE = [
  { id: "murah", label: "Paket Hemat", harga: 140000, estimasiHari: 5, rating: 4.4 },
  { id: "kilat", label: "Paket Kilat", harga: 260000, estimasiHari: 1, rating: 4.7 },
  { id: "premium", label: "Paket Terbaik", harga: 220000, estimasiHari: 3, rating: 5.0 },
];

describe("rankJasaSmart", () => {
  it("memprioritaskan paket paling terjangkau saat mode hemat", () => {
    const ranked = rankJasaSmart(SAMPLE, "hemat");
    expect(ranked[0]?.item.id).toBe("murah");
    expect(ranked[0]?.rank).toBe(1);
    expect(ranked[0]?.scorePercent).toBeGreaterThan(0);
  });

  it("memprioritaskan pengerjaan tercepat saat mode cepat", () => {
    const ranked = rankJasaSmart(SAMPLE, "cepat");
    expect(ranked[0]?.item.id).toBe("kilat");
  });

  it("mengembalikan array kosong jika input kosong", () => {
    expect(rankJasaSmart([], "seimbang")).toEqual([]);
  });
});
