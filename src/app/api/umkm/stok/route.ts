import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

const stockSchema = z.object({
  namaProduk: z.string().trim().min(2),
  rerataPenjualan: z.number().min(0),
  faktorPenyesuaian: z.number().positive(),
  stokSaatIni: z.number().int().min(0),
  perkiraanPermintaan: z.number().int().min(0),
  opsiDipilih: z.string().trim().min(2),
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
    const parsed = stockSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data estimasi stok tidak valid." }, { status: 400 });
    }

    const created = await prisma.estimasiStok.create({
      data: { umkmId: umkm.id, ...parsed.data },
    });
    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan estimasi stok." }, { status: 500 });
  }
}

