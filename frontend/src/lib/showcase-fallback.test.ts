import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { signSessionToken } from "./auth/token";
import {
  authenticateShowcaseAccount,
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
});
