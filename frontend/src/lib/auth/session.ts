import "server-only";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";

export type UserRole = "UMKM" | "KREATOR" | "ADMIN";

export interface SessionPayload {
  userId: string;
  peran: UserRole;
  nama: string;
  email: string;
  exp?: number;
}

const COOKIE_NAME = "plp_token";

export function decodeSessionToken(token: string): SessionPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length === 3) {
      // Standard JWT format from Go backend
      const payloadBase64 = parts[1];
      const parsed = JSON.parse(
        Buffer.from(payloadBase64, "base64url").toString("utf8")
      );
      if (!parsed.userId || !parsed.peran) return null;
      if (parsed.exp && Date.now() >= parsed.exp * 1000) return null;
      return {
        userId: parsed.userId,
        peran: parsed.peran as UserRole,
        nama: parsed.nama || "",
        email: parsed.email || "",
        exp: parsed.exp ? parsed.exp * 1000 : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  await connection();
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value || store.get("plp_session")?.value;
  if (!raw) return null;
  return decodeSessionToken(raw);
}

export async function getAuthToken(): Promise<string | null> {
  await connection();
  const store = await cookies();
  return store.get(COOKIE_NAME)?.value || store.get("plp_session")?.value || null;
}

export async function setSessionCookie(token: string): Promise<void> {
  const [store, hdrs] = await Promise.all([cookies(), headers()]);
  const isHttps = hdrs.get("x-forwarded-proto") === "https" || process.env.COOKIE_SECURE === "true";
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isHttps,
    maxAge: 7 * 24 * 60 * 60,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
  store.delete("plp_session");
}
