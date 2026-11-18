import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

const createProductSchema = z.object({
  nama: z.string().trim().min(2),
  harga: z.number().int().positive(),
  deskripsi: z.string().trim().min(3),
  foto: z.string().trim().min(1),
});

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.peran !== "UMKM") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const umkm = await prisma.umkm.findUnique({ where: { penggunaId: session.userId } });
    if (!umkm) return NextResponse.json({ error: "UMKM tidak ditemukan." }, { status: 404 });

    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data produk tidak valid." },
        { status: 400 }
      );
    }

    const product = await prisma.produk.create({
      data: {
        umkmId: umkm.id,
        ...parsed.data,
      },
    });

    return NextResponse.json({ ok: true, product }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan produk." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.peran !== "UMKM") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const umkm = await prisma.umkm.findUnique({ where: { penggunaId: session.userId } });
    if (!umkm) return NextResponse.json({ error: "UMKM tidak ditemukan." }, { status: 404 });

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID produk dibutuhkan." }, { status: 400 });

    await prisma.produk.deleteMany({
      where: { id, umkmId: umkm.id },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus produk." }, { status: 500 });
  }
}

