import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession, getAuthToken } from "@/lib/auth/session";
import { getMe, type ApiMeResponse } from "@/lib/api-client";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { VerificationOnboardingClient } from "@/components/auth/VerificationOnboardingClient";

export const metadata: Metadata = {
  title: "Status Verifikasi & Onboarding Mitra | Pasar Lokal Pintar",
  robots: { index: false, follow: false },
};

async function VerificationContent() {
  const session = await getSession();
  if (!session) redirect("/masuk");

  const token = (await getAuthToken()) || "";
  let user: ApiMeResponse | null = null;
  try {
    user = await getMe(token);
  } catch {
    redirect("/masuk");
  }

  if (!user) redirect("/masuk");
  if (user.peran === "ADMIN") redirect("/admin");

  const isUmkm = user.peran === "UMKM";
  const status =
    (isUmkm ? user.umkm?.statusVerifikasi : user.kreator?.statusVerifikasi) || "MENUNGGU";
  const namaEntitas =
    (isUmkm ? user.umkm?.namaUsaha : user.kreator?.namaStudio) || user.nama;
  const deskripsi =
    (isUmkm ? user.umkm?.deskripsi : user.kreator?.bio) || "";
  const kategoriNama =
    (isUmkm ? user.umkm?.kategori?.nama : user.kreator?.kategori?.nama) ||
    (isUmkm ? "UMKM Lokal" : "Jasa Kreatif");
  const lokasiNama =
    (isUmkm ? user.umkm?.lokasi?.nama : user.kreator?.lokasi?.nama) || "Kota Semarang";
  const kontak =
    (isUmkm ? user.umkm?.kontak : user.kreator?.kontak) || "-";
  const catatanAdmin =
    (isUmkm ? user.umkm?.catatanAdmin : user.kreator?.catatanAdmin) ?? null;

  return (
    <VerificationOnboardingClient
      peran={isUmkm ? "UMKM" : "KREATOR"}
      status={status}
      namaPemilik={user.nama}
      email={user.email}
      namaEntitas={namaEntitas}
      deskripsi={deskripsi}
      kategoriNama={kategoriNama}
      lokasiNama={lokasiNama}
      kontak={kontak}
      catatanAdmin={catatanAdmin}
    />
  );
}

async function NavbarWithSession() {
  const session = await getSession();
  return <PublicNavbar currentUser={session} />;
}

export default function MenungguVerifikasiPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<PublicNavbarSkeleton />}>
        <NavbarWithSession />
      </Suspense>
      <main id="main" className="flex-1 py-8 sm:py-12 lg:py-14 halo-canvas">
        <div className="container-page max-w-5xl">
          <Suspense
            fallback={
              <div className="h-[460px] rounded-[28px] bg-[var(--color-paper-elevated)] border border-[var(--color-rule)] animate-pulse" />
            }
          >
            <VerificationContent />
          </Suspense>
        </div>
      </main>
      <FooterMast />
    </div>
  );
}
