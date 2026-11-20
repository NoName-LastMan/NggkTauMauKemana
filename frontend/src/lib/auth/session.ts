import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { decodeSessionToken, type SessionPayload, type UserRole } from "./token";

export { decodeSessionToken, type SessionPayload, type UserRole };

const COOKIE_NAME = "plp_token";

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
