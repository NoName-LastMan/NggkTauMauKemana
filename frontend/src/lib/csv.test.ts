import { describe, expect, it } from "vitest";
import { buildCsvContent, escapeCsvCell } from "./csv";

describe("CSV utilities", () => {
  it("quotes commas, quotes, and newlines per RFC 4180", () => {
    expect(escapeCsvCell('Kopi "Senja", Tembalang')).toBe('"Kopi ""Senja"", Tembalang"');
    expect(escapeCsvCell("Baris 1\nBaris 2")).toBe('"Baris 1\nBaris 2"');
  });

  it("neutralizes formula injection characters at start of cell", () => {
    expect(escapeCsvCell("=CMD|' /C calc'!A0")).toBe("'=CMD|' /C calc'!A0");
    expect(escapeCsvCell("+SUM(A1:A2)")).toBe("'+SUM(A1:A2)");
    expect(escapeCsvCell("@SUM(1,1)")).toBe("\"'@SUM(1,1)\"");
  });

  it("builds UTF-8 BOM CSV content with CRLF rows", () => {
    const out = buildCsvContent(["Nama", "Nilai"], [["Kopi Senja", 120]]);
    expect(out.startsWith("\uFEFF")).toBe(true);
    expect(out).toBe("\uFEFFNama,Nilai\r\nKopi Senja,120");
  });
});

