import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const umkm = await prisma.umkm.findUnique({
      where: { slug },
      select: { id: true, statusVerifikasi: true },
    });

    if (!umkm || umkm.statusVerifikasi !== "TERVERIFIKASI") {
      return NextResponse.json({ error: "Etalase tidak tersedia." }, { status: 404 });
    }

    await prisma.$transaction([
      prisma.kunjunganEtalase.create({
        data: { umkmId: umkm.id, sumber: "tautan" },
      }),
      prisma.umkm.update({
        where: { id: umkm.id },
        data: { jumlahKunjungan: { increment: 1 } },
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

