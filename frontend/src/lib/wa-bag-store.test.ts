import { describe, expect, it } from "vitest";
import { applyBagDelta, groupWaBagByStore, parseWaBagJson } from "./wa-bag-store";

const kopiItem = {
  storeSlug: "kopi-roti-senja",
  storeName: "Kedai Kopi & Roti Senja",
  storeContact: "081234567890",
  productId: "prod-1",
  productName: "Es Kopi Susu Gula Aren",
  harga: 18000,
  foto: "/images/hero-umkm-kopi.jpg",
};

const lumpiaItem = {
  storeSlug: "lumpia-bu-tini",
  storeName: "Lumpia Gang Lombok Bu Tini",
  storeContact: "081322223333",
  productId: "prod-2",
  productName: "Lumpia Basah Rebung",
  harga: 20000,
  foto: "/images/umkm-lumpia-semarang.jpg",
};

describe("wa-bag-store", () => {
  it("menambah, memperbarui jumlah, dan menghapus item saat qty <= 0", () => {
    let bag = applyBagDelta([], kopiItem, 1);
    expect(bag).toHaveLength(1);
    expect(bag[0].qty).toBe(1);

    bag = applyBagDelta(bag, kopiItem, 2);
    expect(bag[0].qty).toBe(3);

    bag = applyBagDelta(bag, kopiItem, -3);
    expect(bag).toHaveLength(0);
  });

  it("mengelompokkan catatan belanja per gerai dengan estimasi total akurat", () => {
    let bag = applyBagDelta([], kopiItem, 2);
    bag = applyBagDelta(bag, lumpiaItem, 1);

    const groups = groupWaBagByStore(bag);
    expect(groups).toHaveLength(2);
    expect(groups[0].totalItems).toBe(2);
    expect(groups[0].estimatedTotal).toBe(36000);
    expect(groups[1].totalItems).toBe(1);
    expect(groups[1].estimatedTotal).toBe(20000);
  });

  it("memulihkan JSON rusak secara aman tanpa lempar error", () => {
    expect(parseWaBagJson("{bukan json")).toEqual([]);
    expect(parseWaBagJson(null)).toEqual([]);
  });
});

