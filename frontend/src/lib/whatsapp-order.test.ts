import { describe, expect, it } from "vitest";
import {
  buildMultiItemWhatsAppHref,
  buildMultiItemWhatsAppMessage,
  calculateOrderEstimate,
} from "./whatsapp-order";

describe("whatsapp-order multi-item note builder", () => {
  it("calculates total items and estimated rupiah while ignoring non-positive qty", () => {
    const result = calculateOrderEstimate([
      { id: "p1", nama: "Es Kopi Susu", harga: 18000, qty: 2 },
      { id: "p2", nama: "Croissant", harga: 22000, qty: 1 },
      { id: "p3", nama: "Item Nol", harga: 50000, qty: 0 },
    ]);
    expect(result).toEqual({ totalItems: 3, estimatedTotal: 58000 });
  });

  it("builds a clean WhatsApp message and encoded URL with optional buyer note", () => {
    const msg = buildMultiItemWhatsAppMessage({
      umkmNama: "Kedai Kopi Senja",
      items: [
        { id: "p1", nama: "Es Kopi Susu", harga: 18000, qty: 2 },
        { id: "p2", nama: "Kue Putu", harga: 14000, qty: 1 },
      ],
      buyerNote: "Es sedikit, ambil pukul 16.00",
      storefrontUrl: "https://pasarlokal.id/etalase/kopi-roti-senja",
    });

    expect(msg).toContain("1. Es Kopi Susu (2 x");
    expect(msg).toContain("2. Kue Putu (1 x");
    expect(msg).toContain("Catatan pembeli: Es sedikit, ambil pukul 16.00");
    expect(msg).toContain("Tautan etalase: https://pasarlokal.id/etalase/kopi-roti-senja");

    const href = buildMultiItemWhatsAppHref({
      baseHref: "https://wa.me/6281234567890",
      umkmNama: "Kedai Kopi Senja",
      items: [{ id: "p1", nama: "Es Kopi Susu", harga: 18000, qty: 2 }],
    });
    expect(href.startsWith("https://wa.me/6281234567890?text=")).toBe(true);
  });

  it("returns original href untouched for non-WhatsApp tel links", () => {
    const href = buildMultiItemWhatsAppHref({
      baseHref: "tel:0241234567",
      umkmNama: "Kedai Kopi Senja",
      items: [{ id: "p1", nama: "Es Kopi Susu", harga: 18000, qty: 1 }],
    });
    expect(href).toBe("tel:0241234567");
  });
});

