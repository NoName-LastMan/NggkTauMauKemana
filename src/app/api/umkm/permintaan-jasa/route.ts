import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

const createBriefSchema = z.object({
  kategoriJasa: z.string().trim().min(2),
  deskripsi: z.string().trim().min(10),
  anggaranMaks: z.number().int().positive(),
  tenggatHari: z.number().int().positive().max(60),
});

const workHistorySchema = z.object({
  permintaanId: z.string().min(1),
  selesai: z.boolean(),
  rating: z.number().int().min(1).max(5),
  catatan: z.string().trim().optional(),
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
    const parsed = createBriefSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data permintaan jasa tidak valid." },
        { status: 400 }
      );
    }

    const created = await prisma.permintaanJasa.create({
      data: {
        umkmId: umkm.id,
        ...parsed.data,
      },
    });

    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan permintaan jasa." }, { status: 500 });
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

    const body = await request.json();
    const parsed = workHistorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data histori kerja tidak valid." }, { status: 400 });
    }

    const permintaan = await prisma.permintaanJasa.findFirst({
      where: { id: parsed.data.permintaanId, umkmId: umkm.id },
    });

    if (!permintaan || !permintaan.kreatorTerpilihId) {
      return NextResponse.json({ error: "Permintaan atau kreator belum ditetapkan." }, { status: 404 });
    }

    const kreatorId = permintaan.kreatorTerpilihId;

    await prisma.$transaction(async (tx) => {
      await tx.historiKerja.create({
        data: {
          permintaanId: permintaan.id,
          umkmId: umkm.id,
          kreatorId,
          selesai: parsed.data.selesai,
          rating: parsed.data.rating,
          catatan: parsed.data.catatan ?? null,
        },
      });

      await tx.permintaanJasa.update({
        where: { id: permintaan.id },
        data: { status: parsed.data.selesai ? "SELESAI" : "BATAL" },
      });

      // FR-25: Recompute verified rating from recorded work history
      const allRatings = await tx.historiKerja.findMany({
        where: { kreatorId },
        select: { rating: true },
      });
      if (allRatings.length > 0) {
        const avg = allRatings.reduce((acc, r) => acc + r.rating, 0) / allRatings.length;
        await tx.kreator.update({
          where: { id: kreatorId },
          data: { ratingHistori: Number(avg.toFixed(2)) },
        });
      }
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal mencatat histori kerja." }, { status: 500 });
  }
}

