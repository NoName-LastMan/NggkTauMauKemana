import { describe, expect, it } from "vitest";
import { computeReadinessScore } from "./readiness-quiz";

describe("readiness-quiz", () => {
  it("prioritizes foto-produk and classifies Rintisan when visual assets are minimal", () => {
    const res = computeReadinessScore({
      foto: "seadanya",
      kemasan: "polos",
      konten: "jarang",
      etalase: "belum",
      anggaran: 220000,
      tenggatHari: 4,
    });

    expect(res.scorePercent).toBeLessThanOrEqual(35);
    expect(res.levelLabel).toBe("Rintisan");
    expect(res.recommendedKategoriSlug).toBe("foto-produk");
    expect(res.needsStorefrontSetup).toBe(true);
  });

  it("recommends desain-logo-kemasan when photos are already professional but packaging is plain", () => {
    const res = computeReadinessScore({
      foto: "profesional",
      kemasan: "polos",
      konten: "kadang",
      etalase: "chat",
      anggaran: 275000,
      tenggatHari: 5,
    });

    expect(res.recommendedKategoriSlug).toBe("desain-logo-kemasan");
    expect(res.levelLabel).toBe("Berkembang");
  });

  it("classifies Siap Bersaing when all four dimensions are mature", () => {
    const res = computeReadinessScore({
      foto: "profesional",
      kemasan: "bermerek",
      konten: "rutin",
      etalase: "rapi",
      anggaran: 350000,
      tenggatHari: 7,
    });

    expect(res.scorePercent).toBeGreaterThanOrEqual(85);
    expect(res.levelLabel).toBe("Siap Bersaing");
    expect(res.needsStorefrontSetup).toBe(false);
  });
});

