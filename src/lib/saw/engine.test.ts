import { describe, expect, it } from "vitest";
import { evaluateSaw, estimateDailyStock, type SawAlternative, type SawCriterion } from "./engine";

describe("Mesin Keputusan SAW (PRD Bagian 13 & 16)", () => {
  const creatorCriteria: SawCriterion[] = [
    {
      id: "harga",
      label: "Harga Jasa",
      plainDescription: "Biaya pengerjaan dari kreator (makin murah makin baik)",
      direction: "cost",
      weight: 0.4,
      unit: "Rp",
    },
    {
      id: "rating",
      label: "Rating Histori",
      plainDescription: "Penilaian kerja terdokumentasi sebelumnya",
      direction: "benefit",
      weight: 0.35,
      unit: "bintang",
    },
    {
      id: "kesesuaian",
      label: "Kesesuaian Portofolio",
      plainDescription: "Skor kecocokan gaya karya 1 hingga 5 dari pemilik UMKM",
      direction: "benefit",
      weight: 0.25,
      unit: "skor",
    },
  ];

  it("UT-01 & UT-02: menghitung normalisasi cost (min/x) dan benefit (x/max) serta peringkat SAW akurat", () => {
    const alternatives: SawAlternative[] = [
      {
        id: "k1",
        name: "Rina Studio",
        eligible: true,
        values: { harga: 150_000, rating: 4, kesesuaian: 4 },
        meta: {},
      },
      {
        id: "k2",
        name: "Bima Visual",
        eligible: true,
        values: { harga: 200_000, rating: 5, kesesuaian: 5 },
        meta: {},
      },
      {
        id: "k3",
        name: "Sari Grafis",
        eligible: true,
        values: { harga: 180_000, rating: 3, kesesuaian: 3 },
        meta: {},
      },
    ];

    const res = evaluateSaw(alternatives, creatorCriteria);

    expect(res.excluded).toHaveLength(0);
    expect(res.weightsAutoNormalized).toBe(false);

    // Cek normalisasi UT-01 (harga cost: min = 150.000)
    const rina = res.ranked.find((r) => r.alternative.id === "k1")!;
    const bima = res.ranked.find((r) => r.alternative.id === "k2")!;
    const sari = res.ranked.find((r) => r.alternative.id === "k3")!;

    expect(rina.breakdown.find((b) => b.criterionId === "harga")?.normalizedValue).toBeCloseTo(1, 5);
    expect(bima.breakdown.find((b) => b.criterionId === "harga")?.normalizedValue).toBeCloseTo(150_000 / 200_000, 5);
    expect(sari.breakdown.find((b) => b.criterionId === "harga")?.normalizedValue).toBeCloseTo(150_000 / 180_000, 5);

    // Cek normalisasi UT-02 (rating benefit: max = 5)
    expect(rina.breakdown.find((b) => b.criterionId === "rating")?.normalizedValue).toBeCloseTo(4 / 5, 5);
    expect(bima.breakdown.find((b) => b.criterionId === "rating")?.normalizedValue).toBeCloseTo(5 / 5, 5);
    expect(sari.breakdown.find((b) => b.criterionId === "rating")?.normalizedValue).toBeCloseTo(3 / 5, 5);

    // Skor total Bima = 0.4*(0.75) + 0.35*(1) + 0.25*(1) = 0.30 + 0.35 + 0.25 = 0.90
    // Skor total Rina = 0.4*(1) + 0.35*(0.8) + 0.25*(0.8) = 0.40 + 0.28 + 0.20 = 0.88
    expect(res.ranked[0].alternative.id).toBe("k2");
    expect(bima.score).toBeCloseTo(0.9, 5);
    expect(rina.score).toBeCloseTo(0.88, 5);
  });

  it("UT-03 & BR-01: mengeluarkan kreator yang tidak tersedia sebelum tenggat sebelum penilaian", () => {
    const alternatives: SawAlternative[] = [
      {
        id: "k1",
        name: "Rina Studio",
        eligible: true,
        values: { harga: 180_000, rating: 4, kesesuaian: 4 },
        meta: {},
      },
      {
        id: "k-busy",
        name: "Dimas Penuh",
        eligible: false,
        ineligibleReason: "Kapasitas penuh sebelum tenggat 25 Nov",
        values: { harga: 100_000, rating: 5, kesesuaian: 5 },
        meta: {},
      },
      {
        id: "k2",
        name: "Sari Grafis",
        eligible: true,
        values: { harga: 200_000, rating: 5, kesesuaian: 4 },
        meta: {},
      },
    ];

    const res = evaluateSaw(alternatives, creatorCriteria);

    expect(res.excluded).toHaveLength(1);
    expect(res.excluded[0].id).toBe("k-busy");
    expect(res.ranked).toHaveLength(2);
    // Pastikan min harga dihitung dari kandidat yang LOLOS saja (180rb), BUKAN 100rb milik Dimas!
    expect(res.columnExtremes.harga.min).toBe(180_000);
  });

  it("FR-34 & BR-02: menormalkan bobot otomatis jika jumlah != 1 dan menolak bobot negatif", () => {
    const unnormalizedCriteria: SawCriterion[] = [
      { ...creatorCriteria[0], weight: 60 },
      { ...creatorCriteria[1], weight: 20 },
      { ...creatorCriteria[2], weight: 20 },
    ];

    const alternatives: SawAlternative[] = [
      { id: "a", name: "A", eligible: true, values: { harga: 100, rating: 4, kesesuaian: 4 }, meta: {} },
      { id: "b", name: "B", eligible: true, values: { harga: 200, rating: 5, kesesuaian: 5 }, meta: {} },
    ];

    const res = evaluateSaw(alternatives, unnormalizedCriteria);
    expect(res.weightsAutoNormalized).toBe(true);
    expect(res.normalizedCriteria.reduce((s, c) => s + c.normalizedWeight, 0)).toBeCloseTo(1, 6);
    expect(res.normalizedCriteria[0].normalizedWeight).toBeCloseTo(0.6, 5);

    expect(() =>
      evaluateSaw(alternatives, [{ ...creatorCriteria[0], weight: -0.1 }])
    ).toThrow();
  });

  it("FR-42 & FR-43: menghitung estimasi stok harian dengan 3 opsi what-if", () => {
    const stock = estimateDailyStock(40, 1.25, 10);
    expect(stock.estimatedDemand).toBe(50);
    expect(stock.options).toHaveLength(3);
    expect(stock.options[1].units).toBe(40); // butuh 50, stok ada 10 -> tambah 40
    expect(stock.options[1].projectedLeftover).toBe(0);
  });
});

