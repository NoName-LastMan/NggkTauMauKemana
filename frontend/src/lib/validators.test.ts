import { describe, expect, it } from "vitest";
import { formatRupiah, sanitizeContactHref } from "./validators";

describe("sanitizeContactHref", () => {
  it("normalizes Indonesian phone numbers into wa.me links", () => {
    expect(sanitizeContactHref("0812-3456-7890")).toBe("https://wa.me/6281234567890");
    expect(sanitizeContactHref("+62 811 2233 4455")).toBe("https://wa.me/6281122334455");
  });

  it("allows safe https links and blocks javascript/data URIs", () => {
    expect(sanitizeContactHref("https://instagram.com/kopisenja")).toBe(
      "https://instagram.com/kopisenja"
    );
    expect(sanitizeContactHref("javascript:alert(1)")).toBe("#");
    expect(sanitizeContactHref("data:text/html,<script>alert(1)</script>")).toBe("#");
  });
});

describe("formatRupiah", () => {
  it("formats IDR amounts without fractional decimals", () => {
    const formatted = formatRupiah(180000);
    expect(formatted).toContain("180.000");
    expect(formatted).toContain("Rp");
  });
});

