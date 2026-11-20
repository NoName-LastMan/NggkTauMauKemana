import crypto from "node:crypto";
import { describe, expect, it, afterEach } from "vitest";
import { decodeSessionToken } from "./token";

function signHs256(payload: Record<string, unknown>, secret: string, alg = "HS256"): string {
  const header = Buffer.from(JSON.stringify({ alg, typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", secret)
    .update(`${header}.${body}`)
    .digest("base64url");
  return `${header}.${body}.${sig}`;
}

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

describe("decodeSessionToken", () => {
  it("verifies a valid HS256 token and returns claims", () => {
    const secret = "unit-test-secret-32-chars-minimum";
    process.env.SESSION_SECRET = secret;
    const exp = Math.floor(Date.now() / 1000) + 3600;
    const token = signHs256(
      { userId: "usr_1", peran: "UMKM", nama: "Andi", email: "andi@kopisenja.id", exp },
      secret
    );

    const decoded = decodeSessionToken(token);
    expect(decoded).toEqual({
      userId: "usr_1",
      peran: "UMKM",
      nama: "Andi",
      email: "andi@kopisenja.id",
      exp: exp * 1000,
    });
  });

  it("rejects tampered signature, wrong algorithm, and expired token", () => {
    const secret = "unit-test-secret-32-chars-minimum";
    process.env.SESSION_SECRET = secret;
    const valid = signHs256(
      { userId: "usr_1", peran: "UMKM", exp: Math.floor(Date.now() / 1000) + 3600 },
      secret
    );
    const parts = valid.split(".");
    const tampered = `${parts[0]}.${parts[1]}.${parts[2].slice(0, -2)}aa`;
    expect(decodeSessionToken(tampered)).toBeNull();

    const noneAlg = signHs256({ userId: "usr_1", peran: "ADMIN" }, secret, "none");
    expect(decodeSessionToken(noneAlg)).toBeNull();

    const expired = signHs256(
      { userId: "usr_1", peran: "UMKM", exp: Math.floor(Date.now() / 1000) - 10 },
      secret
    );
    expect(decodeSessionToken(expired)).toBeNull();
  });

  it("fails closed in production when SESSION_SECRET is unset", () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    delete process.env.SESSION_SECRET;
    const devSigned = signHs256(
      { userId: "usr_1", peran: "ADMIN" },
      "pasar-lokal-pintar-dev-session-secret-key-super-secure"
    );
    expect(decodeSessionToken(devSigned)).toBeNull();
  });
});

