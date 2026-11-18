import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

const supplierSchema = z.object({
  nama: z.string().trim().min(2),
  bahanUtama: z.string().trim().min(2),
  hargaPerUnit: z.number().int().positive(),
  kualitasSkor: z.number().min(1).max(5),
  waktuKirimHari: z.number().int().positive(),
  tersedia: z.boolean(),
  kontak: z.string().trim().min(6),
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
    const parsed = supplierSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data supplier tidak valid." },
        { status: 400 }
      );
    }

    const created = await prisma.supplier.create({
      data: { umkmId: umkm.id, ...parsed.data },
    });
    return NextResponse.json({ ok: true, supplier: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan supplier." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.peran !== "UMKM") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }
    const umkm = await prisma.umkm.findUnique({ where: { penggunaId: session.userId } });
    if (!umkm) return NextResponse.json({ error: "UMKM tidak ditemukan." }, { status: 404 });

    const body = (await request.json()) as { id?: string; tersedia?: boolean };
    if (!body.id || typeof body.tersedia !== "boolean") {
      return NextResponse.json({ error: "Data pembaruan tidak valid." }, { status: 400 });
    }

    await prisma.supplier.updateMany({
      where: { id: body.id, umkmId: umkm.id },
      data: { tersedia: body.tersedia },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui status supplier." }, { status: 500 });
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
    if (!id) return NextResponse.json({ error: "ID dibutuhkan." }, { status: 400 });

    await prisma.supplier.deleteMany({ where: { id, umkmId: umkm.id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus supplier." }, { status: 500 });
  }
}

