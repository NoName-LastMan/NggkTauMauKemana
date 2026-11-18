import "server-only";
import { redirect } from "next/navigation";
import { getSession, type SessionPayload, type UserRole } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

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
  const umkm = await prisma.umkm.findUnique({
    where: { penggunaId: session.userId },
    include: { kategori: true, lokasi: true },
  });
  if (!umkm) redirect("/daftar");
  return { session, umkm };
}

export async function requireKreatorWorkspace() {
  const session = await requireAuth(["KREATOR"]);
  const kreator = await prisma.kreator.findUnique({
    where: { penggunaId: session.userId },
    include: { kategori: true, lokasi: true, portofolio: true },
  });
  if (!kreator) redirect("/daftar");
  return { session, kreator };
}

