import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

const verifikasiSchema = z.discriminatedUnion("target", [
  z.object({
    target: z.literal("UMKM"),
    id: z.string().min(1),
    status: z.enum(["MENUNGGU", "TERVERIFIKASI", "DITOLAK"]),
    catatanAdmin: z.string().trim().optional(),
  }),
  z.object({
    target: z.literal("KREATOR"),
    id: z.string().min(1),
    status: z.enum(["MENUNGGU", "TERVERIFIKASI", "DITOLAK"]),
    catatanAdmin: z.string().trim().optional(),
  }),
  z.object({
    target: z.literal("PRODUK"),
    id: z.string().min(1),
    aksi: z.enum(["TOGGLE", "HAPUS"]),
    tersedia: z.boolean().optional(),
  }),
]);

export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.peran !== "ADMIN") {
      return NextResponse.json(
        { error: "Hanya admin platform yang berwenang melakukan kurasi." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = verifikasiSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Payload moderasi tidak valid." },
        { status: 400 }
      );
    }

    const payload = parsed.data;

    if (payload.target === "UMKM") {
      if (payload.status === "DITOLAK" && (!payload.catatanAdmin || payload.catatanAdmin.length < 6)) {
        return NextResponse.json(
          { error: "Penolakan wajib disertai catatan admin minimal 6 karakter." },
          { status: 400 }
        );
      }

      const updated = await prisma.umkm.update({
        where: { id: payload.id },
        data: {
          statusVerifikasi: payload.status,
          catatanAdmin:
            payload.status === "TERVERIFIKASI"
              ? payload.catatanAdmin || "Etalase telah terverifikasi dan tampil publik."
              : payload.catatanAdmin ?? null,
        },
        select: { id: true, statusVerifikasi: true, catatanAdmin: true },
      });
      return NextResponse.json({ ok: true, item: updated });
    }

    if (payload.target === "KREATOR") {
      if (payload.status === "DITOLAK" && (!payload.catatanAdmin || payload.catatanAdmin.length < 6)) {
        return NextResponse.json(
          { error: "Penolakan wajib disertai catatan admin minimal 6 karakter." },
          { status: 400 }
        );
      }

      const updated = await prisma.kreator.update({
        where: { id: payload.id },
        data: {
          statusVerifikasi: payload.status,
          catatanAdmin:
            payload.status === "TERVERIFIKASI"
              ? payload.catatanAdmin || "Profil kreator aktif pada Bursa Kreator SAW."
              : payload.catatanAdmin ?? null,
        },
        select: { id: true, statusVerifikasi: true, catatanAdmin: true },
      });
      return NextResponse.json({ ok: true, item: updated });
    }

    if (payload.aksi === "HAPUS") {
      await prisma.produk.delete({ where: { id: payload.id } });
      return NextResponse.json({ ok: true, deleted: true });
    }

    if (typeof payload.tersedia !== "boolean") {
      return NextResponse.json({ error: "Status ketersediaan produk wajib diisi." }, { status: 400 });
    }

    const updatedProduk = await prisma.produk.update({
      where: { id: payload.id },
      data: { tersedia: payload.tersedia },
      select: { id: true, tersedia: true },
    });
    return NextResponse.json({ ok: true, item: updatedProduk });
  } catch {
    return NextResponse.json(
      { error: "Data target tidak ditemukan atau gagal diperbarui." },
      { status: 500 }
    );
  }
}

