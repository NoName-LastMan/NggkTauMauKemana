import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getKreatorPublicDetail } from "@/lib/api-client";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { KreatorDetailClient } from "@/components/jasa/KreatorDetailClient";
import { SkeletonRows } from "@/components/ui/StateViews";

export const metadata: Metadata = {
  title: "Profil Kreator & Paket Jasa | Pasar Lokal Pintar",
  description: "Lihat portofolio, paket jasa, dan ulasan kreator lokal terverifikasi.",
};

async function KreatorDetailContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ paket?: string }>;
}) {
  await connection();
  const { id } = await params;
  const { paket } = await searchParams;

  const [session, detail] = await Promise.all([
    getSession(),
    getKreatorPublicDetail(id).catch(() => null),
  ]);

  if (!detail?.kreator) {
    notFound();
  }

  return (
    <>
      <PublicNavbar currentUser={session} />
      <main id="main" className="flex-1 py-8 lg:py-12 bg-studio-hero">
        <div className="container-page">
          <KreatorDetailClient
            detail={detail}
            userRole={session?.peran ?? null}
            highlightedPaketId={paket}
          />
        </div>
      </main>
    </>
  );
}

export default function KreatorDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ paket?: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense
        fallback={
          <>
            <PublicNavbarSkeleton />
            <main className="flex-1 container-page py-12">
              <SkeletonRows rows={6} />
            </main>
          </>
        }
      >
        <KreatorDetailContent params={params} searchParams={searchParams} />
      </Suspense>
      <FooterMast />
    </div>
  );
}
