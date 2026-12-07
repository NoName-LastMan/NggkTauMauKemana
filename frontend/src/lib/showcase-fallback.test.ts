import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { signSessionToken } from "./auth/token";
import {
  authenticateShowcaseAccount,
  registerShowcaseAccount,
  resetShowcaseStoreForTests,
  resolveShowcaseEndpoint,
} from "./showcase-fallback";

const umkmToken = signSessionToken({
  userId: "usr-andi",
  peran: "UMKM",
  nama: "Andi Prasetyo",
  email: "andi@kopisenja.id",
})!;

const kreatorToken = signSessionToken({
  userId: "usr-rina",
  peran: "KREATOR",
  nama: "Rina Wulandari",
  email: "rina@studiokarsa.id",
})!;

const adminToken = signSessionToken({
  userId: "usr-admin",
  peran: "ADMIN",
  nama: "Ratna Wijaya",
  email: "admin@pasarlokal.id",
})!;

beforeEach(() => {
  resetShowcaseStoreForTests();
  delete process.env.DISABLE_OFFLINE_SHOWCASE;
});

afterEach(() => {
  delete process.env.DISABLE_OFFLINE_SHOWCASE;
});

describe("showcase-fallback dataset, routing & RBAC security", () => {
  it("returns verified Semarang UMKMs and filters by kategori and search query", () => {
    const all = resolveShowcaseEndpoint("GET", "/etalase");
    expect(all?.status).toBe(200);
    expect(Array.isArray(all?.data) && all.data.length).toBe(19);

    const kopiOnly = resolveShowcaseEndpoint("GET", "/etalase?kategori=minuman-kopi");
    expect(Array.isArray(kopiOnly?.data) && kopiOnly.data.length).toBe(5);

    const search = resolveShowcaseEndpoint("GET", "/etalase?q=lumpia");
    expect(Array.isArray(search?.data) && search.data.length).toBe(1);
  });

  it("resolves verified storefront detail and rejects unknown or pending slugs", () => {
    const ok = resolveShowcaseEndpoint("GET", "/etalase/kopi-roti-senja");
    expect(ok?.status).toBe(200);
    expect((ok?.data as { namaUsaha: string }).namaUsaha).toBe("Kedai Kopi & Roti Senja");

    const lumpia = resolveShowcaseEndpoint("GET", "/etalase/lumpia-bu-tini");
    expect(lumpia?.status).toBe(200);
    expect((lumpia?.data as { namaUsaha: string }).namaUsaha).toBe("Lumpia Gang Lombok Bu Tini");

    const pending = resolveShowcaseEndpoint("GET", "/etalase/keripik-nusa-rasa");
    expect(pending?.status).toBe(404);

    const missing = resolveShowcaseEndpoint("GET", "/etalase/tidak-ada");
    expect(missing?.status).toBe(404);
  });

  it("enforces signed JWT authentication and strict role isolation (RBAC)", () => {
    // Forged unsigned token must be rejected with 401
    const forgedPayload = Buffer.from(
      JSON.stringify({ userId: "usr-admin", peran: "ADMIN", email: "admin@pasarlokal.id" })
    ).toString("base64url");
    const forgedToken = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${forgedPayload}.invalidsig`;

    expect(resolveShowcaseEndpoint("GET", "/auth/me", null, forgedToken)?.status).toBe(401);
    expect(resolveShowcaseEndpoint("GET", "/admin/dashboard", null, undefined)?.status).toBe(401);
    expect(resolveShowcaseEndpoint("GET", "/admin/dashboard", null, umkmToken)?.status).toBe(403);
    expect(resolveShowcaseEndpoint("GET", "/umkm/dashboard", null, kreatorToken)?.status).toBe(403);
    expect(resolveShowcaseEndpoint("GET", "/kreator/dashboard", null, umkmToken)?.status).toBe(403);

    // Valid roles succeed
    expect(resolveShowcaseEndpoint("GET", "/auth/me", null, adminToken)?.status).toBe(200);
    expect(resolveShowcaseEndpoint("GET", "/admin/dashboard", null, adminToken)?.status).toBe(200);
    expect(resolveShowcaseEndpoint("GET", "/kreator/dashboard", null, kreatorToken)?.status).toBe(200);
  });

  it("honors DISABLE_OFFLINE_SHOWCASE kill switch", () => {
    process.env.DISABLE_OFFLINE_SHOWCASE = "true";
    expect(resolveShowcaseEndpoint("GET", "/etalase")).toBeNull();
  });

  it("computes realistic impact stats and supports authorized demo mutations", () => {
    const stats = resolveShowcaseEndpoint("GET", "/dampak");
    expect(stats?.status).toBe(200);
    const data = stats?.data as { totalUmkmVerified: number; totalKreatorVerified: number };
    expect(data.totalUmkmVerified).toBe(19);
    expect(data.totalKreatorVerified).toBe(10);

    const created = resolveShowcaseEndpoint(
      "POST",
      "/umkm/supplier",
      {
        nama: "Toko Kemasan Baru",
        bahanUtama: "Cup 16oz",
        hargaPerUnit: 1100,
        kualitasSkor: 4.4,
        waktuKirimHari: 2,
        tersedia: true,
      },
      umkmToken
    );
    expect(created?.status).toBe(201);

    const list = resolveShowcaseEndpoint("GET", "/umkm/supplier", null, umkmToken);
    expect(Array.isArray(list?.data) && list.data.length).toBe(7);

    // Kreator can toggle capacity
    const toggled = resolveShowcaseEndpoint(
      "PATCH",
      "/kreator/profil",
      { kapasitasTersedia: false },
      kreatorToken
    );
    expect(toggled?.status).toBe(200);
    expect((toggled?.data as { kapasitasTersedia: boolean }).kapasitasTersedia).toBe(false);

    // Admin can approve pending UMKM
    const approved = resolveShowcaseEndpoint(
      "PATCH",
      "/admin/verifikasi",
      { target: "UMKM", id: "umkm-keripik", status: "TERVERIFIKASI" },
      adminToken
    );
    expect(approved?.status).toBe(200);
  });

  it("authenticates only the 3 seeded demo accounts with the demo password", () => {
    expect(authenticateShowcaseAccount("andi@kopisenja.id", "LokalPintar2026!")?.peran).toBe("UMKM");
    expect(authenticateShowcaseAccount("rina@studiokarsa.id", "LokalPintar2026!")?.peran).toBe("KREATOR");
    expect(authenticateShowcaseAccount("admin@pasarlokal.id", "LokalPintar2026!")?.peran).toBe("ADMIN");
    expect(authenticateShowcaseAccount("andi@kopisenja.id", "salah")).toBeNull();
  });

  it("supports public kreator detail & two-way Bursa Kreator proposal workflow", () => {
    const krList = resolveShowcaseEndpoint("GET", "/kreator/list");
    const firstId = (krList?.data as Array<{ id: string }>)[0].id;

    // Public detail & layanan must succeed WITHOUT token
    const detail = resolveShowcaseEndpoint("GET", `/kreator/${firstId}`);
    expect(detail?.status).toBe(200);
    const pubLayanan = resolveShowcaseEndpoint("GET", `/kreator/${firstId}/layanan`);
    expect(pubLayanan?.status).toBe(200);

    // 1. UMKM creates an open brief
    const createdBrief = resolveShowcaseEndpoint(
      "POST",
      "/umkm/permintaan-jasa",
      { kategoriJasa: "Foto Produk", deskripsi: "Foto 10 menu roti", anggaranMaks: 250000, tenggatHari: 4 },
      umkmToken
    );
    expect(createdBrief?.status).toBe(201);
    const briefId = (createdBrief?.data as { id: string }).id;

    // 2. Kreator sees open brief and submits proposal
    const openBefore = resolveShowcaseEndpoint("GET", "/kreator/brief-terbuka", null, kreatorToken);
    expect(openBefore?.status).toBe(200);
    const bidRes = resolveShowcaseEndpoint(
      "POST",
      "/kreator/penawaran",
      { permintaanId: briefId, hargaTawaran: 180000, estimasiHari: 3, pesanProposal: "Siap foto studio" },
      kreatorToken
    );
    expect(bidRes?.status).toBe(201);
    const offerId = (bidRes?.data as { id: string }).id;

    // 3. UMKM accepts proposal
    const acceptRes = resolveShowcaseEndpoint(
      "POST",
      `/umkm/permintaan-jasa/${briefId}/terima-penawaran`,
      { penawaranId: offerId },
      umkmToken
    );
    expect(acceptRes?.status).toBe(200);
    expect((acceptRes?.data as { status: string }).status).toBe("DIPILIH");

    // 4. Kreator declines -> brief reopens cleanly to MENINJAU
    const declineRes = resolveShowcaseEndpoint(
      "PATCH",
      `/kreator/permintaan/${briefId}/tanggapan`,
      { aksi: "TOLAK" },
      kreatorToken
    );
    expect(declineRes?.status).toBe(200);
    expect((declineRes?.data as { status: string }).status).toBe("MENINJAU");
  });

  it("registers a new MENUNGGU account, resolves /auth/me, and supports reject + ajukan-ulang", () => {
    const reg = registerShowcaseAccount({
      nama: "Budi Santoso",
      email: "budi@rotiungaran.id",
      password: "PasswordKuat123",
      peran: "UMKM",
      namaUsahaAtauStudio: "Roti Bakar Ungaran",
      kategori: "kat-kuliner",
      area: "lok-banyumanik",
      kontak: "081299887766",
    });
    expect("account" in reg).toBe(true);
    if (!("account" in reg)) return;

    expect(reg.me.umkm?.statusVerifikasi).toBe("MENUNGGU");
    expect(reg.me.umkm?.namaUsaha).toBe("Roti Bakar Ungaran");

    // Duplicate email rejected with 409
    const dup = registerShowcaseAccount({
      nama: "Budi 2",
      email: "budi@rotiungaran.id",
      password: "PasswordKuat123",
      peran: "UMKM",
      namaUsahaAtauStudio: "Roti 2",
      kategori: "kat-kuliner",
      area: "lok-banyumanik",
      kontak: "081299887766",
    });
    expect("error" in dup && dup.status).toBe(409);

    // Newly registered user can also authenticate and query /auth/me
    expect(authenticateShowcaseAccount("budi@rotiungaran.id", "PasswordKuat123")?.id).toBe(
      reg.account.id
    );
    const newToken = signSessionToken({
      userId: reg.account.id,
      peran: reg.account.peran,
      nama: reg.account.nama,
      email: reg.account.email,
    })!;
    const meRes = resolveShowcaseEndpoint("GET", "/auth/me", null, newToken);
    expect(meRes?.status).toBe(200);
    expect((meRes?.data as { umkm: { namaUsaha: string } }).umkm.namaUsaha).toBe(
      "Roti Bakar Ungaran"
    );

    // Admin rejects with note -> user resubmits via /auth/ajukan-ulang -> returns to MENUNGGU
    const rejRes = resolveShowcaseEndpoint(
      "PATCH",
      "/admin/verifikasi",
      {
        target: "UMKM",
        id: reg.me.umkm!.id,
        status: "DITOLAK",
        catatanAdmin: "Lengkapi nomor WhatsApp aktif dan deskripsi produk.",
      },
      adminToken
    );
    expect(rejRes?.status).toBe(200);

    const resub = resolveShowcaseEndpoint(
      "POST",
      "/auth/ajukan-ulang",
      {
        namaUsahaAtauStudio: "Roti Bakar Arang Ungaran",
        deskripsi: "Roti bakar arang tradisional tiap sore di Banyumanik.",
        kontak: "081299887755",
      },
      newToken
    );
    expect(resub?.status).toBe(200);
    expect((resub?.data as { statusVerifikasi: string }).statusVerifikasi).toBe("MENUNGGU");
  });
});
