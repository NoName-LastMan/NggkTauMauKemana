import { describe, expect, it } from "vitest";
import {
  analyzeDecisionHealth,
  buildCalibrationQuery,
  parseCalibratedWeightsFromParams,
  type DecisionAuditInput,
} from "./health";

describe("Decision Health SAW Audit Engine", () => {
  it("handles an empty decision ledger cleanly", () => {
    const report = analyzeDecisionHealth([]);
    expect(report.status).toBe("BELUM_CUKUP_DATA");
    expect(report.overallScore).toBe(0);
    expect(report.subScores.efektivitasHasil).toBeNull();
    expect(report.findings).toHaveLength(0);
  });

  it("detects price dominance and late supplier correlation, returning exact 100% calibrated weights", () => {
    const items: DecisionAuditInput[] = [
      {
        id: "log_1",
        jenis: "SUPPLIER",
        berbedaDariSaran: false,
        alasan: "Fokus harga termurah untuk akhir pekan.",
        bobotDipakai: [
          { nama: "Harga Satuan", persen: 65 },
          { nama: "Kualitas Bahan", persen: 25 },
          { nama: "Waktu Kirim", persen: 10 },
        ],
        outcome: {
          source: "EVALUASI_SUPPLIER",
          status: "TERLAMBAT",
          rating: 3,
          catatan: "Tiba hari ke-4.",
        },
      },
      {
        id: "log_2",
        jenis: "SUPPLIER",
        berbedaDariSaran: false,
        alasan: "Masih memprioritaskan harga murah.",
        bobotDipakai: [
          { nama: "harga", persen: 60 },
          { nama: "kualitas", persen: 25 },
          { nama: "waktuKirim", persen: 15 },
        ],
        outcome: {
          source: "EVALUASI_SUPPLIER",
          status: "SESUAI_HARAPAN",
          rating: 4,
        },
      },
    ];

    const report = analyzeDecisionHealth(items);
    expect(report.findings.some((f) => f.id === "SUPPLIER-dom-harga")).toBe(true);
    expect(report.findings.some((f) => f.id === "SUPPLIER-low-waktu")).toBe(true);

    const cal = report.profiles.supplier.calibratedWeights;
    expect(cal.harga + cal.kualitas + cal.waktu).toBe(100);
    expect(cal.waktu).toBeGreaterThanOrEqual(25);
    expect(cal.harga).toBeLessThan(60);
  });

  it("scores balanced, well-documented, successful decisions as SEHAT", () => {
    const items: DecisionAuditInput[] = [
      {
        id: "log_k1",
        jenis: "KREATOR",
        berbedaDariSaran: true,
        alasan: "Lokasi studio sangat dekat dengan kedai sehingga roti bisa difoto selagi hangat.",
        bobotDipakai: [
          { nama: "Harga Jasa", persen: 35 },
          { nama: "Rating Histori", persen: 35 },
          { nama: "Kesesuaian Portofolio", persen: 30 },
        ],
        outcome: {
          source: "HISTORI_KERJA",
          status: "SESUAI_HARAPAN",
          rating: 5,
        },
      },
      {
        id: "log_s1",
        jenis: "SUPPLIER",
        berbedaDariSaran: false,
        alasan: "Mengikuti peringkat #1 SAW.",
        bobotDipakai: [
          { nama: "Harga Satuan", persen: 40 },
          { nama: "Kualitas Bahan", persen: 35 },
          { nama: "Waktu Kirim", persen: 25 },
        ],
        outcome: {
          source: "EVALUASI_SUPPLIER",
          status: "SESUAI_HARAPAN",
          rating: 5,
        },
      },
    ];

    const report = analyzeDecisionHealth(items);
    expect(report.status).toBe("SEHAT");
    expect(report.overallScore).toBeGreaterThanOrEqual(85);
    expect(report.outcomeComparison.followedTop.avgRating).toBe(5);
    expect(report.outcomeComparison.ownerAdjusted.avgRating).toBe(5);
  });

  it("serializes and parses calibrated query parameters safely", () => {
    const qs = buildCalibrationQuery({ harga: 35, kualitas: 35, waktu: 30 });
    const parsed = parseCalibratedWeightsFromParams(new URLSearchParams(qs), [
      "harga",
      "kualitas",
      "waktu",
    ]);
    expect(parsed).toEqual({ harga: 35, kualitas: 35, waktu: 30 });

    expect(
      parseCalibratedWeightsFromParams(new URLSearchParams("w_harga=abc"), [
        "harga",
        "kualitas",
        "waktu",
      ])
    ).toBeNull();
  });
});

