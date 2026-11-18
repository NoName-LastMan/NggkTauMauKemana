import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validators";
import { setSessionCookie } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data masuk tidak valid." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.pengguna.findUnique({
      where: { email },
      include: {
        umkm: { select: { id: true, statusVerifikasi: true, slug: true } },
        kreator: { select: { id: true, statusVerifikasi: true } },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Email atau kata sandi tidak cocok." },
        { status: 401 }
      );
    }

    const validPassword = await bcrypt.compare(parsed.data.password, user.kataSandi);
    if (!validPassword) {
      return NextResponse.json(
        { error: "Email atau kata sandi tidak cocok." },
        { status: 401 }
      );
    }

    await setSessionCookie({
      userId: user.id,
      peran: user.peran,
      nama: user.nama,
      email: user.email,
    });

    let redirectTo = "/";
    if (user.peran === "ADMIN") redirectTo = "/admin";
    else if (user.peran === "UMKM") {
      redirectTo =
        user.umkm?.statusVerifikasi === "MENUNGGU" ? "/menunggu-verifikasi" : "/umkm";
    } else if (user.peran === "KREATOR") {
      redirectTo =
        user.kreator?.statusVerifikasi === "MENUNGGU" ? "/menunggu-verifikasi" : "/kreator";
    }

    return NextResponse.json({
      ok: true,
      peran: user.peran,
      redirectTo,
    });
  } catch {
    return NextResponse.json(
      { error: "Terjadi gangguan saat memproses masuk. Coba beberapa saat lagi." },
      { status: 500 }
    );
  }
}

