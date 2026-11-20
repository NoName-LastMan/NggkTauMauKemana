import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Clock, CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { getSession, getAuthToken } from "@/lib/auth/session";
import { getMe, type ApiMeResponse } from "@/lib/api-client";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { Button } from "@/components/ui/Button";
import { ResubmitVerificationForm } from "@/components/auth/ResubmitVerificationForm";

export const metadata: Metadata = {
  title: "Status Verifikasi Mitra | Pasar Lokal Pintar",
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

  const status =
    user.peran === "UMKM" ? user.umkm?.statusVerifikasi : user.kreator?.statusVerifikasi;
  const namaEntitas = user.peran === "UMKM" ? user.umkm?.namaUsaha : user.kreator?.namaStudio;
  const catatan = user.peran === "UMKM" ? user.umkm?.catatanAdmin : user.kreator?.catatanAdmin;

  if (status === "TERVERIFIKASI") {
    return (
      <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-8 space-y-5">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)]">
          <CheckCircle size={24} weight="regular" aria-hidden="true" />
        </span>
        <h1 className="heading-3 text-[var(--color-ink)]">Akun Anda telah terverifikasi</h1>
        <p className="body-3 text-[var(--color-ink-2)]">
          Profil <strong>{namaEntitas}</strong> sudah aktif dan siap tampil di halaman publik.
        </p>
        <Button href={user.peran === "UMKM" ? "/umkm" : "/kreator"} variant="primary">
          Masuk ke Ruang Kerja
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-8 space-y-5">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-amber-subtle)] text-[var(--color-amber)]">
        <Clock size={24} weight="regular" aria-hidden="true" />
      </span>
      <h1 className="heading-3 text-[var(--color-ink)]">
        {status === "DITOLAK" ? "Verifikasi Memerlukan Perbaikan" : "Menunggu Verifikasi Admin"}
      </h1>
      <p className="body-3 text-[var(--color-ink-2)]">
        Etalase UMKM atau profil kreator <strong>{namaEntitas}</strong> hanya tampil publik setelah
        ditinjau kurator agar keaslian data tetap terpercaya.
      </p>
      {catatan ? (
        <div className="p-4 rounded-[8px] border border-[var(--color-rule)] bg-[var(--color-paper)] body-6 text-[var(--color-ink)]">
          Catatan admin: {catatan}
        </div>
      ) : null}
      {status === "DITOLAK" ? (
        <ResubmitVerificationForm
          peran={user.peran === "UMKM" ? "UMKM" : "KREATOR"}
          initialNama={namaEntitas || ""}
          initialDeskripsi={
            user.peran === "UMKM" ? user.umkm?.deskripsi || "" : user.kreator?.bio || ""
          }
          initialKontak={
            user.peran === "UMKM" ? user.umkm?.kontak || "" : user.kreator?.kontak || ""
          }
        />
      ) : null}
      <div className="flex flex-wrap gap-3 pt-2">
        <Button href="/etalase" variant="secondary">
          Lihat Etalase Publik
        </Button>
        <Button href="/masuk" variant="quiet">
          Masuk dengan Akun Lain
        </Button>
      </div>
    </div>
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
      <main id="main" className="flex-1 py-16">
        <div className="container-page max-w-2xl">
          <Suspense fallback={<div className="h-48 rounded-[var(--radius-card)] bg-[var(--color-paper-2)] animate-pulse" />}>
            <VerificationContent />
          </Suspense>
        </div>
      </main>
      <FooterMast />
    </div>
  );
}
