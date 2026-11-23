import { describe, expect, it } from "vitest";
import { getStoreOpenStatus, getWibMinutes } from "./open-hours";

describe("open-hours WIB parser", () => {
  it("converts UTC time accurately to WIB (UTC+7)", () => {
    // 03:30 UTC = 10:30 WIB (630 minutes)
    const d = new Date("2026-11-23T03:30:00.000Z");
    expect(getWibMinutes(d)).toBe(10 * 60 + 30);
  });

  it("marks storefront open during daytime WIB hours", () => {
    // 09:15 WIB = 02:15 UTC
    const morning = new Date("2026-11-23T02:15:00.000Z");
    const status = getStoreOpenStatus("07.00 - 21.30 WIB", morning);
    expect(status.isOpen).toBe(true);
    expect(status.label).toBe("Buka Sekarang");
    expect(status.detail).toBe("Tutup 21.30 WIB");
  });

  it("marks storefront closed outside WIB hours", () => {
    // 22:00 WIB = 15:00 UTC
    const night = new Date("2026-11-23T15:00:00.000Z");
    const status = getStoreOpenStatus("07.00 - 21.30 WIB", night);
    expect(status.isOpen).toBe(false);
    expect(status.label).toBe("Tutup Sementara");
    expect(status.detail).toBe("Buka 07.00 WIB");
  });

  it("handles overnight hours and 24-hour storefronts", () => {
    // 01:00 WIB = 18:00 UTC previous day
    const lateNight = new Date("2026-11-23T18:00:00.000Z");
    expect(getStoreOpenStatus("18.00 - 02.00 WIB", lateNight).isOpen).toBe(true);
    expect(getStoreOpenStatus("24 Jam", lateNight).isOpen).toBe(true);
  });
});

