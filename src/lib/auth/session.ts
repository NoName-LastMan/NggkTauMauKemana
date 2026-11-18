import "server-only";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";

export type UserRole = "UMKM" | "KREATOR" | "ADMIN";

export interface SessionPayload {
  userId: string;
  peran: UserRole;
  nama: string;
  email: string;
  exp: number;
}

const COOKIE_NAME = "plp_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 hari

function getSecret(): string {
  const envSecret = process.env.SESSION_SECRET;
  if (envSecret && envSecret.length >= 16) return envSecret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET wajib diisi minimal 16 karakter di production.");
  }
  return "pasar-lokal-pintar-dev-session-secret-key";
}

function signToken(payloadBase64: string): string {
  return createHmac("sha256", getSecret()).update(payloadBase64).digest("base64url");
}

export function encodeSessionToken(payload: Omit<SessionPayload, "exp">): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const payloadBase64 = Buffer.from(JSON.stringify(fullPayload), "utf8").toString("base64url");
  const signature = signToken(payloadBase64);
  return `${payloadBase64}.${signature}`;
}

export function decodeSessionToken(token: string): SessionPayload | null {
  try {
    const [payloadBase64, signature] = token.split(".");
    if (!payloadBase64 || !signature) return null;
    const expectedSig = signToken(payloadBase64);
    const sigBuf = Buffer.from(signature, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    const parsed = JSON.parse(
      Buffer.from(payloadBase64, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!parsed.userId || !parsed.peran || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  await connection();
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  if (!raw) return null;
  return decodeSessionToken(raw);
}

export async function setSessionCookie(payload: Omit<SessionPayload, "exp">): Promise<void> {
  const [store, hdrs] = await Promise.all([cookies(), headers()]);
  const isHttps = hdrs.get("x-forwarded-proto") === "https" || process.env.COOKIE_SECURE === "true";
  const token = encodeSessionToken(payload);
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isHttps,
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

