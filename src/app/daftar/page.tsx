import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { AuthClient } from "@/components/auth/AuthClient";

async function RegisterContent() {
  const [session, categories, locations] = await Promise.all([
    getSession(),
    prisma.kategori.findMany({ orderBy: { nama: "asc" } }),
    prisma.lokasi.findMany({ orderBy: { nama: "asc" } }),
  ]);

  return (
    <>
      <PublicNavbar currentUser={session} />
      <main id="main" className="flex-1 py-12 lg:py-16">
        <div className="container-page">
          <AuthClient initialMode="daftar" categories={categories} locations={locations} />
        </div>
      </main>
    </>
  );
}

export default function DaftarPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<PublicNavbarSkeleton />}>
        <RegisterContent />
      </Suspense>
      <FooterMast />
    </div>
  );
}

