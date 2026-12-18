import { describe, expect, it } from "vitest";
import type { ApiUmkm } from "@/lib/api-client";
import {
  collectWeeklyProducts,
  extractProductDistricts,
  filterWeeklyProducts,
  toWaBagInput,
} from "./featured-products";

function makeUmkm(overrides: Partial<ApiUmkm> & { id: string; slug: string }): ApiUmkm {
  return {
    id: overrides.id,
    slug: overrides.slug,
    namaUsaha: overrides.namaUsaha ?? "Toko Contoh",
    deskripsi: "Deskripsi contoh",
    alamat: "Semarang",
    kontak: "6281234567890",
    jamOperasional: "08:00 - 20:00",
    fotoSampul: "/images/hero-umkm-kopi.jpg",
    temaEtalase: "cobalt",
    statusVerifikasi: "TERVERIFIKASI",
    kategori: overrides.kategori ?? { id: "k1", nama: "Kuliner", slug: "kuliner" },
    lokasi: "lokasi" in overrides ? overrides.lokasi : { id: "l1", nama: "Tembalang" },
    produk: overrides.produk ?? [
      { id: `${overrides.id}-p1`, nama: "Produk 1", harga: 20000, foto: "/images/hero-umkm-kopi.jpg", tersedia: true },
    ],
  } as unknown as ApiUmkm;
}

describe("featured-products", () => {
  it("falls back to Kota Semarang when lokasi is missing and deduplicates districts", () => {
    const items = [
      makeUmkm({ id: "1", slug: "a", lokasi: undefined as unknown as ApiUmkm["lokasi"] }),
      makeUmkm({ id: "2", slug: "b", lokasi: { id: "l2", nama: "Tembalang" } as ApiUmkm["lokasi"] }),
      makeUmkm({ id: "3", slug: "c", lokasi: { id: "l3", nama: "Tembalang" } as ApiUmkm["lokasi"] }),
    ];
    const picks = collectWeeklyProducts(items);
    expect(picks[0].lokasiNama).toBe("Kota Semarang");
    expect(extractProductDistricts(picks)).toEqual(["Kota Semarang", "Tembalang"]);
  });

  it("filters by both category group and district, and returns empty array when no match", () => {
    const items = [
      makeUmkm({
        id: "1",
        slug: "kopi-roti-senja",
        kategori: { id: "k2", nama: "Kopi", slug: "minuman-kopi" } as ApiUmkm["kategori"],
        lokasi: { id: "l1", nama: "Tembalang" } as ApiUmkm["lokasi"],
      }),
      makeUmkm({
        id: "2",
        slug: "lumpia-bu-tini",
        namaUsaha: "Lumpia Bu Tini",
        kategori: { id: "k1", nama: "Kuliner", slug: "kuliner" } as ApiUmkm["kategori"],
        lokasi: { id: "l2", nama: "Semarang Tengah" } as ApiUmkm["lokasi"],
      }),
    ];
    const picks = collectWeeklyProducts(items);
    expect(filterWeeklyProducts(picks, "minuman", "Tembalang")).toHaveLength(1);
    expect(filterWeeklyProducts(picks, "minuman", "Semarang Tengah")).toHaveLength(0);
    expect(filterWeeklyProducts(picks, "semua", "")).toHaveLength(2);
    expect(filterWeeklyProducts(picks, "semua", "", 8, "lumpia")).toHaveLength(1);
    expect(filterWeeklyProducts(picks, "semua", "", 8, "tidak-ada")).toHaveLength(0);
  });

  it("maps FeaturedProductPick into WaBagEntry input payload cleanly", () => {
    const [pick] = collectWeeklyProducts([
      makeUmkm({
        id: "1",
        slug: "kopi-roti-senja",
        namaUsaha: "Kedai Kopi Senja",
        kontak: "6281234567890",
      }),
    ]);

    expect(toWaBagInput(pick)).toEqual({
      storeSlug: "kopi-roti-senja",
      storeName: "Kedai Kopi Senja",
      storeContact: "6281234567890",
      productId: "1-p1",
      productName: "Produk 1",
      harga: 20000,
      foto: "/images/hero-umkm-kopi.jpg",
    });
  });
});

