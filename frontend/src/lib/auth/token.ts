import crypto from "node:crypto";

export type UserRole = "UMKM" | "KREATOR" | "ADMIN";

export interface SessionPayload {
  userId: string;
  peran: UserRole;
  nama: string;
  email: string;
  exp?: number;
}

export function getSessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET?.trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  return "pasar-lokal-pintar-dev-session-secret-key-super-secure";
}

export function signSessionToken(
  payload: Omit<SessionPayload, "exp">,
  expiresInSeconds = 60 * 60 * 24 * 7
): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;

  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const headerB64 = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payloadB64 = Buffer.from(
    JSON.stringify({
      userId: payload.userId,
      peran: payload.peran,
      nama: payload.nama,
      email: payload.email,
      exp,
    })
  ).toString("base64url");
  const sigB64 = crypto
    .createHmac("sha256", secret)
    .update(`${headerB64}.${payloadB64}`)
    .digest("base64url");
  return `${headerB64}.${payloadB64}.${sigB64}`;
}

export function decodeSessionToken(token: string): SessionPayload | null {
  try {
    const secret = getSessionSecret();
    if (!secret) return null;

    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [headerB64, payloadB64, sigB64] = parts;
    const header = JSON.parse(Buffer.from(headerB64, "base64url").toString("utf8"));
    if (header?.alg !== "HS256") return null;

    const expectedSig = crypto
      .createHmac("sha256", secret)
      .update(`${headerB64}.${payloadB64}`)
      .digest();
    const providedSig = Buffer.from(sigB64, "base64url");
    if (
      providedSig.length !== expectedSig.length ||
      !crypto.timingSafeEqual(providedSig, expectedSig)
    ) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    if (!parsed.userId || !parsed.peran) return null;
    if (parsed.exp && Date.now() >= parsed.exp * 1000) return null;

    return {
      userId: parsed.userId,
      peran: parsed.peran as UserRole,
      nama: parsed.nama || "",
      email: parsed.email || "",
      exp: parsed.exp ? parsed.exp * 1000 : undefined,
    };
  } catch {
    return null;
  }
}

