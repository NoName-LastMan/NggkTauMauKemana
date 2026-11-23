import { describe, expect, it } from "vitest";
import {
  buildGoogleMapsEmbedUrl,
  buildGoogleMapsExternalUrl,
  resolveDistrictGeo,
} from "./maps";

describe("Google Maps district helper", () => {
  it("resolves known Semarang districts and falls back cleanly for unknown or empty names", () => {
    const tembalang = resolveDistrictGeo("Kec. Tembalang", "Kota Semarang");
    expect(tembalang.zoom).toBe(14);
    expect(tembalang.query).toContain("Tembalang");

    const all = resolveDistrictGeo("");
    expect(all.zoom).toBe(12);
    expect(all.query).toContain("Kota Semarang");

    const custom = resolveDistrictGeo("Kec. Ngaliyan", "Kota Semarang");
    expect(custom.query).toContain("Ngaliyan");
  });

  it("builds safe encoded embed and external Google Maps URLs with clamped zoom", () => {
    const embed = buildGoogleMapsEmbedUrl("Kec. Tembalang & Sekitar", 99);
    expect(embed).toContain("https://maps.google.com/maps?q=");
    expect(embed).toContain("z=18");
    expect(embed).toContain("output=embed");

    const ext = buildGoogleMapsExternalUrl("Jl. Banjarsari Selatan No. 18, Semarang");
    expect(ext).toBe(
      "https://www.google.com/maps/search/?api=1&query=Jl.%20Banjarsari%20Selatan%20No.%2018%2C%20Semarang"
    );
  });
});

