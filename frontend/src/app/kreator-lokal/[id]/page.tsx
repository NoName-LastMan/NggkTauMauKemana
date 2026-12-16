import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getAuthToken, getSession } from "@/lib/auth/session";
import { getKreatorPublicDetail, getMe } from "@/lib/api-client";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { KreatorDetailClient } from "@/components/kreator/KreatorDetailClient";
import { SkeletonRows } from "@/components/ui/StateViews";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const detail = await getKreatorPublicDetail(id).catch(() => null);
  if (!detail?.kreator) {
    return { title: "Studio Kreator Tidak Ditemukan | Pasar Lokal Pintar" };
  }
  return {
    title: `${detail.kreator.namaStudio} | Kreator Lokal Pasar Lokal Pintar`,
    description: `${detail.kreator.kategori?.nama || "Jasa Kreatif"} di ${
      detail.kreator.lokasi?.nama || "Semarang"
    }. ${detail.kreator.bio}`,
  };
}

async function KreatorDetailLoader({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ paket?: string }>;
}) {
  const [{ id }, sp, session, token] = await Promise.all([
    params,
    searchParams,
    getSession(),
    getAuthToken(),
  ]);

  const [detail, me] = await Promise.all([
    getKreatorPublicDetail(id).catch(() => null),
    session && token ? getMe(token).catch(() => null) : Promise.resolve(null),
  ]);

  if (!detail?.kreator || detail.kreator.statusVerifikasi !== "TERVERIFIKASI") {
    notFound();
  }

  const umkmVerificationStatus =
    session?.peran === "UMKM" ? me?.umkm?.statusVerifikasi ?? "MENUNGGU" : null;
  const isOwnStudio =
    session?.peran === "KREATOR" && me?.kreator?.id === detail.kreator.id;

  return (
    <>
      <PublicNavbar currentUser={session} />
      <main id="main" className="flex-1 py-8 pb-24 md:pb-14 lg:py-12 bg-studio-hero">
        <div className="container-page">
          <KreatorDetailClient
            detail={detail}
            userRole={session?.peran ?? null}
            umkmVerificationStatus={umkmVerificationStatus}
            isOwnStudio={isOwnStudio}
            initialPaketId={sp.paket || ""}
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
        <KreatorDetailLoader params={params} searchParams={searchParams} />
      </Suspense>
      <FooterMast />
    </div>
  );
}

