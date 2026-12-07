import { describe, expect, it } from "vitest";
import {
  STOREFRONT_THEMES,
  inferDefaultThemeFromCategory,
  isValidStorefrontTheme,
  resolveStorefrontTheme,
} from "./storefront-themes";

describe("storefront-themes", () => {
  it("memvalidasi 10 paket tema resmi dan menolak input asing", () => {
    expect(STOREFRONT_THEMES).toHaveLength(10);
    expect(isValidStorefrontTheme("cobalt")).toBe(true);
    expect(isValidStorefrontTheme("midnight")).toBe(true);
    expect(isValidStorefrontTheme("kuliner")).toBe(true);
    expect(isValidStorefrontTheme("minimalis")).toBe(true);
    expect(isValidStorefrontTheme("brutalist")).toBe(true);
    expect(isValidStorefrontTheme("brutalist-noir")).toBe(true);
    expect(isValidStorefrontTheme("brutalist-lime")).toBe(true);
    expect(isValidStorefrontTheme("sky")).toBe(true);
    expect(isValidStorefrontTheme("nusantara")).toBe(true);
    expect(isValidStorefrontTheme("matcha-atelier")).toBe(true);
    expect(isValidStorefrontTheme("neon-random")).toBe(false);
    expect(isValidStorefrontTheme(null)).toBe(false);
  });

  it("memilih paket tema bawaan cerdas berdasarkan slug kategori saat belum diatur", () => {
    expect(inferDefaultThemeFromCategory("fashion-tenun")).toBe("midnight");
    expect(inferDefaultThemeFromCategory("kriya-kayu")).toBe("minimalis");
    expect(inferDefaultThemeFromCategory("minuman-kopi")).toBe("nusantara");
    expect(inferDefaultThemeFromCategory("kuliner")).toBe("cobalt");
    expect(inferDefaultThemeFromCategory(undefined)).toBe("cobalt");
  });

  it("mengembalikan spesifikasi tema lengkap termasuk Brutalist Citron dan Matcha Organik", () => {
    const kuliner = resolveStorefrontTheme("kuliner", "fashion");
    expect(kuliner.id).toBe("kuliner");
    expect(kuliner.headerLayout).toBe("split-warm");
    expect(kuliner.vars["--store-surface-2"]).toBe("#F2E6EE");

    const brutalistLime = resolveStorefrontTheme("brutalist-lime");
    expect(brutalistLime.headerLayout).toBe("brutalist-grid");
    expect(brutalistLime.isBrutalist).toBe(true);
    expect(brutalistLime.vars["--store-accent-ink"]).toBe("#D8FF3E");

    const matcha = resolveStorefrontTheme("matcha-atelier");
    expect(matcha.headerLayout).toBe("centered-gallery");
    expect(matcha.vars["--store-accent"]).toBe("#1B5E3C");

    const fallbackFashion = resolveStorefrontTheme(undefined, "fashion");
    expect(fallbackFashion.id).toBe("midnight");
    expect(fallbackFashion.isDark).toBe(true);
  });
});
