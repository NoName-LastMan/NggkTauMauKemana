import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validators";
import { setSessionCookie } from "@/lib/auth/session";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 48);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Periksa kembali isian formulir Anda." },
        { status: 400 }
      );
    }

    const { nama, email, password, peran, namaUsahaAtauStudio, kategori, area, kontak } =
      parsed.data;
    const lowerEmail = email.toLowerCase();

    const existing = await prisma.pengguna.findUnique({ where: { email: lowerEmail } });
    if (existing) {
      return NextResponse.json(
        { error: "Email ini sudah terdaftar. Silakan masuk menggunakan akun Anda." },
        { status: 409 }
      );
    }

    const [kategoriRecord, lokasiRecord] = await Promise.all([
      prisma.kategori.findFirst({ where: { id: kategori } }),
      prisma.lokasi.findFirst({ where: { id: area } }),
    ]);

    if (!kategoriRecord || !lokasiRecord) {
      return NextResponse.json(
        { error: "Kategori atau wilayah yang dipilih tidak ditemukan." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.pengguna.create({
        data: {
          nama,
          email: lowerEmail,
          kataSandi: passwordHash,
          peran,
        },
      });

      if (peran === "UMKM") {
        const baseSlug = slugify(namaUsahaAtauStudio) || "umkm-lokal";
        const uniqueSlug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;
        await tx.umkm.create({
          data: {
            penggunaId: user.id,
            slug: uniqueSlug,
            namaUsaha: namaUsahaAtauStudio,
            deskripsi: "Usaha lokal baru yang menunggu kelengkapan katalog dan verifikasi admin.",
            kategoriId: kategoriRecord.id,
            lokasiId: lokasiRecord.id,
            alamatLengkap: lokasiRecord.nama,
            jamBuka: "08.00 - 20.00 WIB",
            kontak,
            fotoSampul: "/images/hero-umkm-kopi.jpg",
            statusVerifikasi: "MENUNGGU",
          },
        });
      } else {
        await tx.kreator.create({
          data: {
            penggunaId: user.id,
            namaStudio: namaUsahaAtauStudio,
            bio: "Kreator lokal baru yang siap membantu kebutuhan desain, foto produk, atau konten UMKM.",
            kategoriId: kategoriRecord.id,
            lokasiId: lokasiRecord.id,
            hargaMulai: 150000,
            estimasiHari: 3,
            kapasitasTersedia: true,
            ratingHistori: 4.0,
            kontak,
            statusVerifikasi: "MENUNGGU",
          },
        });
      }

      return user;
    });

    await setSessionCookie({
      userId: created.id,
      peran: created.peran,
      nama: created.nama,
      email: created.email,
    });

    return NextResponse.json(
      { ok: true, redirectTo: "/menunggu-verifikasi" },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Pendaftaran belum dapat disimpan. Silakan coba lagi." },
      { status: 500 }
    );
  }
}

