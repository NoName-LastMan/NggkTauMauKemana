import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

const updateSchema = z.object({
  namaUsaha: z.string().trim().min(3),
  deskripsi: z.string().trim().min(10),
  kategoriId: z.string().min(1),
  lokasiId: z.string().min(1),
  alamatLengkap: z.string().trim().min(5),
  jamBuka: z.string().trim().min(3),
  kontak: z.string().trim().min(9),
});

export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.peran !== "UMKM") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Isian profil tidak valid." },
        { status: 400 }
      );
    }

    await prisma.umkm.update({
      where: { penggunaId: session.userId },
      data: parsed.data,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan profil usaha." }, { status: 500 });
  }
}

