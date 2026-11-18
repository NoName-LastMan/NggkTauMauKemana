import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

const updateSchema = z.object({
  namaStudio: z.string().trim().min(3),
  bio: z.string().trim().min(5),
  kategoriId: z.string().min(1),
  lokasiId: z.string().min(1),
  hargaMulai: z.number().int().positive(),
  estimasiHari: z.number().int().positive().max(60),
  kapasitasTersedia: z.boolean(),
  kontak: z.string().trim().min(9),
});

const portfolioSchema = z.object({
  judul: z.string().trim().min(3),
  ringkasan: z.string().trim().min(3),
  gambar: z.string().trim().min(1),
});

export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.peran !== "KREATOR") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data kreator tidak valid." },
        { status: 400 }
      );
    }

    await prisma.kreator.update({
      where: { penggunaId: session.userId },
      data: parsed.data,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan profil kreator." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.peran !== "KREATOR") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const kreator = await prisma.kreator.findUnique({ where: { penggunaId: session.userId } });
    if (!kreator) return NextResponse.json({ error: "Kreator tidak ditemukan." }, { status: 404 });

    const body = await request.json();
    const parsed = portfolioSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data karya tidak valid." },
        { status: 400 }
      );
    }

    const created = await prisma.portofolio.create({
      data: {
        kreatorId: kreator.id,
        judul: parsed.data.judul,
        ringkasan: parsed.data.ringkasan,
        gambar: parsed.data.gambar,
        tahun: new Date().getFullYear(),
      },
    });

    return NextResponse.json({ ok: true, item: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menambahkan portofolio." }, { status: 500 });
  }
}

