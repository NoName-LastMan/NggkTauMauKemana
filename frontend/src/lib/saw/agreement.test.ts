import { describe, expect, it } from "vitest";
import type { ApiPermintaanJasa } from "../api-client";
import { buildOrderWhatsAppMessage, resolveAgreedTerms } from "./agreement";

describe("agreement helpers", () => {
  it("prioritizes accepted PenawaranJasa price & days for BRIEF orders", () => {
    const order: ApiPermintaanJasa = {
      id: "pmj-1",
      umkmId: "umkm-1",
      tipe: "BRIEF",
      kategoriJasa: "Foto Produk",
      deskripsi: "Butuh foto 10 menu kopi",
      anggaranMaks: 300000,
      tenggatHari: 5,
      status: "DIKERJAKAN",
      kreatorTerpilihId: "kr-1",
      dibuatPada: "2026-12-16T00:00:00Z",
      penawaran: [
        {
          id: "pnw-1",
          permintaanId: "pmj-1",
          kreatorId: "kr-1",
          hargaTawaran: 215000,
          estimasiHari: 3,
          pesanProposal: "10 foto edit warna natural + properti kayu",
          status: "DITERIMA",
          dibuatPada: "2026-12-16T01:00:00Z",
        },
        {
          id: "pnw-2",
          permintaanId: "pmj-1",
          kreatorId: "kr-2",
          hargaTawaran: 280000,
          estimasiHari: 4,
          pesanProposal: "Tawaran lain",
          status: "DITOLAK",
          dibuatPada: "2026-12-16T02:00:00Z",
        },
      ],
    };

    const terms = resolveAgreedTerms(order);
    expect(terms.sumberKesepakatan).toBe("PROPOSAL");
    expect(terms.hargaDisepakati).toBe(215000);
    expect(terms.estimasiHari).toBe(3);
    expect(terms.deliverables).toContain("properti kayu");
  });

  it("uses LayananKreator details for PAKET_LANGSUNG orders and builds WA message", () => {
    const order: ApiPermintaanJasa = {
      id: "pmj-2",
      umkmId: "umkm-1",
      tipe: "PAKET_LANGSUNG",
      layananId: "lay-1",
      kategoriJasa: "Desain Logo & Kemasan",
      deskripsi: "Desain stiker botol sambal",
      anggaranMaks: 275000,
      tenggatHari: 3,
      status: "DIPILIH",
      kreatorTerpilihId: "kr-tara",
      dibuatPada: "2026-12-16T00:00:00Z",
      layanan: {
        id: "lay-1",
        kreatorId: "kr-tara",
        judul: "Desain Stiker & Pouch Kemasan UMKM",
        deskripsi: "Siap cetak CMYK",
        deliverables: "File PDF/AI siap cetak + mockup 3D",
        harga: 275000,
        estimasiHari: 3,
        jumlahRevisi: 2,
        aktif: true,
      },
      umkm: {
        id: "umkm-1",
        penggunaId: "usr-sari",
        slug: "",
        namaUsaha: "Dapur Sambal Bu Sari",
        deskripsi: "",
        kategoriId: "kat-1",
        lokasiId: "lok-1",
        alamatLengkap: "",
        jamBuka: "",
        kontak: "081228899001",
        fotoSampul: "",
        statusVerifikasi: "TERVERIFIKASI",
        catatanAdmin: null,
        jumlahKunjungan: 0,
      },
      kreatorTerpilih: {
        id: "kr-tara",
        penggunaId: "usr-tara",
        namaStudio: "Tara Aksara Kemasan",
        bio: "",
        kategoriId: "kat-desain",
        lokasiId: "lok-tengah",
        hargaMulai: 200000,
        estimasiHari: 3,
        kapasitasTersedia: true,
        ratingHistori: 4.9,
        kontak: "081233994455",
        statusVerifikasi: "TERVERIFIKASI",
        catatanAdmin: null,
      },
    };

    const terms = resolveAgreedTerms(order);
    expect(terms.sumberKesepakatan).toBe("PAKET");
    expect(terms.judulKerja).toBe("Desain Stiker & Pouch Kemasan UMKM");
    expect(terms.revisiLabel).toContain("2x");

    const msg = buildOrderWhatsAppMessage(order, "UMKM");
    expect(msg).toContain("Tara Aksara Kemasan");
    expect(msg).toContain("Dapur Sambal Bu Sari");
    expect(msg).toContain("0% komisi");
  });
});
