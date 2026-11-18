import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";
import { slugify } from "@/lib/validators";

const createMasterSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("KATEGORI"),
    nama: z.string().trim().min(2, "Nama kategori minimal 2 karakter"),
    untuk: z.enum(["UMKM", "KREATOR"]),
  }),
  z.object({
    type: z.literal("LOKASI"),
    nama: z.string().trim().min(2, "Nama kecamatan minimal 2 karakter"),
    kota: z.string().trim().min(2, "Nama kota minimal 2 karakter"),
  }),
]);

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.peran !== "ADMIN") {
      return NextResponse.json({ error: "Akses admin dibutuhkan." }, { status: 403 });
    }

    const body = await request.json();
    const parsed = createMasterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data master tidak valid." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.type === "KATEGORI") {
      const baseSlug = slugify(data.nama);
      const slug = baseSlug ? `${baseSlug}-${data.untuk.toLowerCase()}` : `kat-${Date.now()}`;
      const existing = await prisma.kategori.findFirst({
        where: { OR: [{ slug }, { nama: data.nama, untuk: data.untuk }] },
      });
      if (existing) {
        return NextResponse.json(
          { error: "Kategori dengan nama tersebut sudah terdaftar." },
          { status: 409 }
        );
      }

      const created = await prisma.kategori.create({
        data: { nama: data.nama, slug, untuk: data.untuk },
      });
      return NextResponse.json({ ok: true, item: created }, { status: 201 });
    }

    const existingLokasi = await prisma.lokasi.findFirst({
      where: { nama: data.nama, kota: data.kota },
    });
    if (existingLokasi) {
      return NextResponse.json(
        { error: "Wilayah kecamatan dan kota tersebut sudah ada." },
        { status: 409 }
      );
    }

    const createdLokasi = await prisma.lokasi.create({
      data: { nama: data.nama, kota: data.kota },
    });
    return NextResponse.json({ ok: true, item: createdLokasi }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menambahkan data master." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.peran !== "ADMIN") {
      return NextResponse.json({ error: "Akses admin dibutuhkan." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const id = searchParams.get("id");
    if (!id || (type !== "KATEGORI" && type !== "LOKASI")) {
      return NextResponse.json({ error: "Parameter penghapusan tidak valid." }, { status: 400 });
    }

    if (type === "KATEGORI") {
      const [umkmUsed, kreatorUsed] = await Promise.all([
        prisma.umkm.count({ where: { kategoriId: id } }),
        prisma.kreator.count({ where: { kategoriId: id } }),
      ]);
      if (umkmUsed > 0 || kreatorUsed > 0) {
        return NextResponse.json(
          {
            error: `Kategori masih dipakai oleh ${umkmUsed} UMKM dan ${kreatorUsed} Kreator sehingga belum dapat dihapus.`,
          },
          { status: 409 }
        );
      }
      await prisma.kategori.delete({ where: { id } });
      return NextResponse.json({ ok: true });
    }

    const [umkmLoc, kreatorLoc] = await Promise.all([
      prisma.umkm.count({ where: { lokasiId: id } }),
      prisma.kreator.count({ where: { lokasiId: id } }),
    ]);
    if (umkmLoc > 0 || kreatorLoc > 0) {
      return NextResponse.json(
        {
          error: `Wilayah masih dipakai oleh ${umkmLoc} UMKM dan ${kreatorLoc} Kreator sehingga belum dapat dihapus.`,
        },
        { status: 409 }
      );
    }
    await prisma.lokasi.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus data master." }, { status: 500 });
  }
}

