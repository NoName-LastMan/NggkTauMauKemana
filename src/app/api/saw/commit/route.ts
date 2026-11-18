import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";
import type { Prisma } from "@/generated/prisma/client";

const commitSchema = z
  .object({
    jenis: z.enum(["KREATOR", "SUPPLIER"]),
    judul: z.string().trim().min(3),
    referensiId: z.string().optional(),
    pilihanAkhirId: z.string().min(1),
    pilihanAkhirNama: z.string().min(1),
    rekomendasiTeratasId: z.string().min(1),
    rekomendasiTeratasNama: z.string().min(1),
    alasan: z.string().trim().optional(),
    bobotDipakai: z.record(z.string(), z.number()),
    ringkasanMasukan: z.record(z.string(), z.unknown()),
    peringkatSnapshot: z.array(z.unknown()),
  })
  .superRefine((val, ctx) => {
    const berbeda = val.pilihanAkhirId !== val.rekomendasiTeratasId;
    if (berbeda && (!val.alasan || val.alasan.trim().length < 10)) {
      ctx.addIssue({
        code: "custom",
        path: ["alasan"],
        message: "Pilihan berbeda dari rekomendasi wajib disertai alasan minimal 10 karakter.",
      });
    }
  });

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.peran !== "UMKM") {
      return NextResponse.json(
        { error: "Hanya pemilik UMKM yang dapat menetapkan keputusan usaha." },
        { status: 403 }
      );
    }

    const umkm = await prisma.umkm.findUnique({ where: { penggunaId: session.userId } });
    if (!umkm) {
      return NextResponse.json({ error: "Profil UMKM tidak ditemukan." }, { status: 404 });
    }

    const body = await request.json();
    const parsed = commitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data keputusan tidak valid." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const berbeda = data.pilihanAkhirId !== data.rekomendasiTeratasId;

    const created = await prisma.$transaction(async (tx) => {
      const masalah = await tx.masalahKeputusan.create({
        data: {
          umkmId: umkm.id,
          jenis: data.jenis,
          judul: data.judul,
          referensiId: data.referensiId,
        },
      });

      await tx.hasilKeputusan.create({
        data: {
          masalahId: masalah.id,
          rekomendasiTeratasId: data.rekomendasiTeratasId,
          pilihanAkhirId: data.pilihanAkhirId,
          alasanPilihan: data.alasan ?? null,
          peringkatJson: data.peringkatSnapshot as Prisma.InputJsonValue,
        },
      });

      await tx.logKeputusan.create({
        data: {
          penggunaId: session.userId,
          masalahId: masalah.id,
          jenis: data.jenis,
          ringkasanMasukan: data.ringkasanMasukan as Prisma.InputJsonValue,
          bobotDipakai: data.bobotDipakai as Prisma.InputJsonValue,
          rekomendasiSistem: data.rekomendasiTeratasNama,
          pilihanAkhir: data.pilihanAkhirNama,
          berbedaDariSaran: berbeda,
          alasan: data.alasan ?? null,
        },
      });

      if (data.jenis === "KREATOR" && data.referensiId) {
        await tx.permintaanJasa.updateMany({
          where: { id: data.referensiId, umkmId: umkm.id },
          data: {
            status: "DIPILIH",
            kreatorTerpilihId: data.pilihanAkhirId,
          },
        });
      }

      return masalah;
    });

    return NextResponse.json({ ok: true, masalahId: created.id });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan keputusan ke database." },
      { status: 500 }
    );
  }
}

