import { describe, expect, it } from "vitest";
import type { ApiPenawaranJasa } from "@/lib/api-client";
import { evaluateSaw } from "./engine";
import {
  buildPlainWinnerSummary,
  buildProposalSawCriteria,
  mapProposalsToSawAlternatives,
} from "./brief-saw-adapter";

const OFFERS: ApiPenawaranJasa[] = [
  {
    id: "pnw-1",
    permintaanId: "pmj-1",
    kreatorId: "kr-1",
    hargaTawaran: 310000,
    estimasiHari: 2,
    pesanProposal: "Cepat 2 hari",
    status: "MENUNGGU",
    dibuatPada: "2026-12-16T00:00:00Z",
    kreator: {
      id: "kr-1",
      penggunaId: "u1",
      namaStudio: "Bima Lensa",
      bio: "",
      kategoriId: "k1",
      lokasiId: "l1",
      hargaMulai: 220000,
      estimasiHari: 2,
      kapasitasTersedia: true,
      ratingHistori: 4.9,
      kontak: "0811111111",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
    },
  },
  {
    id: "pnw-2",
    permintaanId: "pmj-1",
    kreatorId: "kr-2",
    hargaTawaran: 165000,
    estimasiHari: 5,
    pesanProposal: "Hemat",
    status: "MENUNGGU",
    dibuatPada: "2026-12-16T00:00:00Z",
    kreator: {
      id: "kr-2",
      penggunaId: "u2",
      namaStudio: "Sari Visual",
      bio: "",
      kategoriId: "k1",
      lokasiId: "l1",
      hargaMulai: 140000,
      estimasiHari: 4,
      kapasitasTersedia: true,
      ratingHistori: 4.5,
      kontak: "0822222222",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
    },
  },
];

describe("brief-saw-adapter", () => {
  it("keeps all submitted proposals eligible while flagging overBudget and overDeadline", () => {
    const alts = mapProposalsToSawAlternatives(OFFERS, 250000, 4);
    expect(alts).toHaveLength(2);
    expect(alts.every((a) => a.eligible)).toBe(true);
    expect(alts[0].meta.overBudget).toBe(true);
    expect(alts[0].meta.overDeadline).toBe(false);
    expect(alts[1].meta.overBudget).toBe(false);
    expect(alts[1].meta.overDeadline).toBe(true);
  });

  it("produces a plain-language winner summary matching top contribution", () => {
    const alts = mapProposalsToSawAlternatives(OFFERS, 250000, 4);
    const res = evaluateSaw(alts, buildProposalSawCriteria({ harga: 65, hari: 15, rating: 20 }));
    expect(res.ranked[0]?.alternative.id).toBe("pnw-2");
    expect(buildPlainWinnerSummary(res.ranked[0])).toContain("hemat");
  });
});
