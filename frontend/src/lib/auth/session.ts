import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { decodeSessionToken, type SessionPayload, type UserRole } from "./token";

export { decodeSessionToken, type SessionPayload, type UserRole };

const COOKIE_NAME = "plp_token";

export const getAuthToken = cache(async (): Promise<string | null> => {
  await connection();
  const store = await cookies();
  return store.get(COOKIE_NAME)?.value || store.get("plp_session")?.value || null;
});

export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const raw = await getAuthToken();
  if (!raw) return null;
  return decodeSessionToken(raw);
});
