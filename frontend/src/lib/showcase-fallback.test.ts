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

const pendingUmkmToken = signSessionToken({
  userId: "usr-dewi",
  peran: "UMKM",
  nama: "Dewi Lestari",
  email: "dewi@keripiknusa.id",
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

describe("showcase-fallback 11-table parity & RBAC security", () => {
  it("serves public /jasa catalog and /jasa/kreator/:id detail without auth", () => {
    const all = resolveShowcaseEndpoint("GET", "/jasa");
    expect(all?.status).toBe(200);
    expect(Array.isArray(all?.data) && all.data.length).toBeGreaterThan(4);

    const fotoOnly = resolveShowcaseEndpoint("GET", "/jasa?kategori=foto-produk");
    expect(Array.isArray(fotoOnly?.data) && fotoOnly.data.length).toBeGreaterThan(0);

    const detail = resolveShowcaseEndpoint("GET", "/jasa/kreator/kr-rina");
    expect(detail?.status).toBe(200);
    expect((detail?.data as { kreator: { namaStudio: string } }).kreator.namaStudio).toBe(
      "Studio Karsa Rina"
    );

    // Pending creator must not be exposed publicly
    expect(resolveShowcaseEndpoint("GET", "/jasa/kreator/kr-farhan")?.status).toBe(404);
  });

  it("enforces signed JWT, strict role isolation, and RequireVerified (403)", () => {
    const forgedPayload = Buffer.from(
      JSON.stringify({ userId: "usr-admin", peran: "ADMIN", email: "admin@pasarlokal.id" })
    ).toString("base64url");
    const forgedToken = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${forgedPayload}.invalidsig`;

    expect(resolveShowcaseEndpoint("GET", "/auth/me", null, forgedToken)?.status).toBe(401);
    expect(resolveShowcaseEndpoint("GET", "/admin/dashboard", null, undefined)?.status).toBe(401);
    expect(resolveShowcaseEndpoint("GET", "/admin/dashboard", null, umkmToken)?.status).toBe(403);
    expect(resolveShowcaseEndpoint("GET", "/umkm/dashboard", null, kreatorToken)?.status).toBe(403);
    expect(resolveShowcaseEndpoint("GET", "/kreator/dashboard", null, umkmToken)?.status).toBe(403);

    // Pending UMKM can access /auth/me but gets 403 on /umkm/dashboard
    expect(resolveShowcaseEndpoint("GET", "/auth/me", null, pendingUmkmToken)?.status).toBe(200);
    expect(resolveShowcaseEndpoint("GET", "/umkm/dashboard", null, pendingUmkmToken)?.status).toBe(403);

    // Verified roles succeed
    expect(resolveShowcaseEndpoint("GET", "/umkm/dashboard", null, umkmToken)?.status).toBe(200);
    expect(resolveShowcaseEndpoint("GET", "/kreator/dashboard", null, kreatorToken)?.status).toBe(200);
    expect(resolveShowcaseEndpoint("GET", "/admin/dashboard", null, adminToken)?.status).toBe(200);
  });

  it("honors DISABLE_OFFLINE_SHOWCASE kill switch", () => {
    process.env.DISABLE_OFFLINE_SHOWCASE = "true";
    expect(resolveShowcaseEndpoint("GET", "/jasa")).toBeNull();
  });

  it("supports PAKET_LANGSUNG ordering, DIKERJAKAN confirmation, TOLAK -> BATAL, and brief cancellation", () => {
    // 1. UMKM orders PAKET_LANGSUNG from Rina
    const directRes = resolveShowcaseEndpoint(
      "POST",
      "/umkm/permintaan-jasa",
      { layananId: "lay-rina-1", deskripsi: "Foto 10 menu kopi baru" },
      umkmToken
    );
    expect(directRes?.status).toBe(201);
    const orderId = (directRes?.data as { id: string }).id;

    // 2. Kreator confirms TERIMA -> DIKERJAKAN
    const accRes = resolveShowcaseEndpoint(
      "PATCH",
      `/kreator/permintaan/${orderId}/tanggapan`,
      { aksi: "TERIMA" },
      kreatorToken
    );
    expect(accRes?.status).toBe(200);
    expect((accRes?.data as { status: string }).status).toBe("DIKERJAKAN");

    // 3. Repeated TERIMA -> 409
    expect(
      resolveShowcaseEndpoint(
        "PATCH",
        `/kreator/permintaan/${orderId}/tanggapan`,
        { aksi: "TERIMA" },
        kreatorToken
      )?.status
    ).toBe(409);

    // 4. UMKM creates open brief then cancels it via /batal
    const briefRes = resolveShowcaseEndpoint(
      "POST",
      "/umkm/permintaan-jasa",
      { kategoriJasa: "Foto Produk", deskripsi: "Foto hampers", anggaranMaks: 220000, tenggatHari: 3 },
      umkmToken
    );
    expect(briefRes?.status).toBe(201);
    const briefId = (briefRes?.data as { id: string }).id;

    const cancelRes = resolveShowcaseEndpoint(
      "PATCH",
      `/umkm/permintaan-jasa/${briefId}/batal`,
      null,
      umkmToken
    );
    expect(cancelRes?.status).toBe(200);
    expect((cancelRes?.data as { status: string }).status).toBe("BATAL");
  });

  it("supports admin LAYANAN moderation and new account registration + ajukan-ulang", () => {
    const modOff = resolveShowcaseEndpoint(
      "PATCH",
      "/admin/verifikasi",
      { target: "LAYANAN", id: "lay-rina-1", status: "NONAKTIF" },
      adminToken
    );
    expect(modOff?.status).toBe(200);
    expect((modOff?.data as { aktif: boolean }).aktif).toBe(false);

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

    expect(authenticateShowcaseAccount("budi@rotiungaran.id", "PasswordKuat123")?.id).toBe(
      reg.account.id
    );
    const newToken = signSessionToken({
      userId: reg.account.id,
      peran: reg.account.peran,
      nama: reg.account.nama,
      email: reg.account.email,
    })!;
    expect(resolveShowcaseEndpoint("GET", "/umkm/dashboard", null, newToken)?.status).toBe(403);

    const rejRes = resolveShowcaseEndpoint(
      "PATCH",
      "/admin/verifikasi",
      { target: "UMKM", id: reg.me.umkm!.id, status: "DITOLAK", catatanAdmin: "Lengkapi WA aktif." },
      adminToken
    );
    expect(rejRes?.status).toBe(200);

    const resub = resolveShowcaseEndpoint(
      "POST",
      "/auth/ajukan-ulang",
      { namaUsahaAtauStudio: "Roti Bakar Arang Ungaran", kontak: "081299887755" },
      newToken
    );
    expect(resub?.status).toBe(200);
    expect((resub?.data as { statusVerifikasi: string }).statusVerifikasi).toBe("MENUNGGU");
  });
});
