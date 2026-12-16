import { describe, expect, it } from "vitest";
import type { ApiKreator } from "@/lib/api-client";
import { rankCreatorsSmart } from "./smart-creator-sort";

function makeCreator(
  overrides: Partial<ApiKreator> & { id: string; namaStudio: string }
): ApiKreator {
  return {
    id: overrides.id,
    penggunaId: `u-${overrides.id}`,
    namaStudio: overrides.namaStudio,
    bio: "Studio kreatif Semarang",
    kategoriId: "kat-1",
    lokasiId: "lok-1",
    hargaMulai: overrides.hargaMulai ?? 200000,
    estimasiHari: overrides.estimasiHari ?? 4,
    kapasitasTersedia: overrides.kapasitasTersedia ?? true,
    ratingHistori: overrides.ratingHistori ?? 4.7,
    kontak: "6281234567890",
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
  };
}

describe("smart-creator-sort", () => {
  const sample = [
    makeCreator({
      id: "hemat",
      namaStudio: "Studio Hemat",
      hargaMulai: 120000,
      estimasiHari: 6,
      ratingHistori: 4.4,
    }),
    makeCreator({
      id: "cepat",
      namaStudio: "Studio Kilat",
      hargaMulai: 240000,
      estimasiHari: 2,
      ratingHistori: 4.5,
    }),
    makeCreator({
      id: "bintang",
      namaStudio: "Studio Bintang",
      hargaMulai: 300000,
      estimasiHari: 5,
      ratingHistori: 5.0,
    }),
  ];

  it("ranks cheapest studio #1 under hemat priority and fastest #1 under cepat priority", () => {
    const hematRes = rankCreatorsSmart(sample, "hemat");
    expect(hematRes.entries[0].kreator.id).toBe("hemat");
    expect(hematRes.entries[0].rank).toBe(1);

    const cepatRes = rankCreatorsSmart(sample, "cepat");
    expect(cepatRes.entries[0].kreator.id).toBe("cepat");

    const kualitasRes = rankCreatorsSmart(sample, "kualitas");
    expect(kualitasRes.entries[0].kreator.id).toBe("bintang");
  });

  it("handles empty or single-candidate lists safely without throwing", () => {
    const emptyRes = rankCreatorsSmart([], "seimbang");
    expect(emptyRes.entries).toHaveLength(0);
    expect(emptyRes.topThreeEvaluation.ranked).toHaveLength(0);

    const singleRes = rankCreatorsSmart([sample[0]], "seimbang");
    expect(singleRes.entries).toHaveLength(1);
    expect(singleRes.entries[0].scorePercent).toBe(100);
  });
});

