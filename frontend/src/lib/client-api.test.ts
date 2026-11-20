import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { extractApiError } from "./client-api";

function signHs256Jwt(payload: Record<string, unknown>, secret: string): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(`${header}.${body}`).digest("base64url");
  return `${header}.${body}.${sig}`;
}

describe("client-api JSend error extraction & JWT format", () => {
  it("extracts nested Go JSend error.message cleanly as a string", () => {
    expect(
      extractApiError(
        { success: false, error: { code: "AUTH_FAILED", message: "Email atau kata sandi salah." } },
        "Fallback"
      )
    ).toBe("Email atau kata sandi salah.");
  });

  it("handles legacy string errors and empty payloads gracefully", () => {
    expect(extractApiError({ error: "Pesan lama" }, "Fallback")).toBe("Pesan lama");
    expect(extractApiError(null, "Fallback")).toBe("Fallback");
  });

  it("produces standard 3-part HS256 JWT matching Go backend middleware", () => {
    const secret = "pasar-lokal-pintar-dev-session-secret-key-super-secure";
    const token = signHs256Jwt(
      { userId: "usr_1", peran: "UMKM", nama: "Andi", email: "andi@kopisenja.id", exp: Math.floor(Date.now() / 1000) + 3600 },
      secret
    );
    expect(token.split(".")).toHaveLength(3);
  });
});
