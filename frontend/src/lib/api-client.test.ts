import { afterEach, describe, expect, it, vi } from "vitest";
import { apiFetch, extractApiErrorMessage, resolveApiBaseUrl } from "./api-client";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("api-client helpers", () => {
  it("prioritizes BACKEND_INTERNAL_URL and appends /api/v1 once", () => {
    expect(
      resolveApiBaseUrl({
        BACKEND_INTERNAL_URL: "http://backend:8080/",
        NEXT_PUBLIC_API_URL: "https://api.example.com/api/v1",
      })
    ).toBe("http://backend:8080/api/v1");

    expect(
      resolveApiBaseUrl({
        BACKEND_INTERNAL_URL: "http://backend:8080/api/v1/",
      })
    ).toBe("http://backend:8080/api/v1");
  });

  it("falls back to NEXT_PUBLIC_API_URL and then localhost", () => {
    expect(
      resolveApiBaseUrl({
        NEXT_PUBLIC_API_URL: "https://api.pasarlokal.id/api/v1/",
      })
    ).toBe("https://api.pasarlokal.id/api/v1");

    expect(resolveApiBaseUrl({})).toBe("http://localhost:8080/api/v1");
  });

  it("extracts nested error messages or falls back to HTTP status", () => {
    expect(
      extractApiErrorMessage({ error: { message: "Akses ditolak." } }, 403)
    ).toBe("Akses ditolak.");
    expect(extractApiErrorMessage({ message: "Validasi gagal." }, 400)).toBe(
      "Validasi gagal."
    );
    expect(extractApiErrorMessage(null, 502)).toBe("HTTP Error 502");
  });

  it("rethrows live HTTP 4xx errors from Go backend without leaking into showcase fallback", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ success: false, error: { message: "Sesi kedaluwarsa dari Go." } }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      })
    );

    await expect(apiFetch("/etalase")).rejects.toThrow("Sesi kedaluwarsa dari Go.");
  });
});

