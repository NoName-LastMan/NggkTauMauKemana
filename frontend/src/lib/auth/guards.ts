import "server-only";
import { redirect } from "next/navigation";
import { getSession, getAuthToken, type SessionPayload, type UserRole } from "@/lib/auth/session";
import { getMe } from "@/lib/api-client";

export async function requireAuth(allowedRoles?: UserRole[]): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) {
    redirect("/masuk");
  }
  if (allowedRoles && !allowedRoles.includes(session.peran)) {
    redirect("/akses-ditolak");
  }
  return session;
}

export async function requireUmkmWorkspace() {
  const session = await requireAuth(["UMKM"]);
  const token = (await getAuthToken()) || "";
  try {
    const me = await getMe(token);
    if (!me?.umkm) {
      redirect("/daftar");
    }
    if (me.umkm.statusVerifikasi !== "TERVERIFIKASI") {
      redirect("/menunggu-verifikasi");
    }
    return { session, umkm: me.umkm };
  } catch {
    redirect("/masuk");
  }
}

export async function requireKreatorWorkspace() {
  const session = await requireAuth(["KREATOR"]);
  const token = (await getAuthToken()) || "";
  try {
    const me = await getMe(token);
    if (!me?.kreator) {
      redirect("/daftar");
    }
    if (me.kreator.statusVerifikasi !== "TERVERIFIKASI") {
      redirect("/menunggu-verifikasi");
    }
    return { session, kreator: me.kreator };
  } catch {
    redirect("/masuk");
  }
}
