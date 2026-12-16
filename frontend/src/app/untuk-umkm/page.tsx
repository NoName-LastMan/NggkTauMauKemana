import type { Metadata } from "next";
import { Suspense } from "react";
import { getAuthToken, getSession } from "@/lib/auth/session";
import { getDampakStats, getMe } from "@/lib/api-client";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { UmkmLandingHero } from "@/components/landing/UmkmLandingHero";
import { VisualReadinessQuiz } from "@/components/kreator/VisualReadinessQuiz";
import { HomepageTransformationProof } from "@/components/landing/HomepageTransformationProof";
import { StorefrontThemeShowcase } from "@/components/landing/StorefrontThemeShowcase";
import { StickyPillarDiptych } from "@/components/landing/StickyPillarDiptych";
import { LandingSawPlayground } from "@/components/landing/LandingSawPlayground";
import { HowItWorksAndFaq } from "@/components/landing/HowItWorksAndFaq";

export const metadata: Metadata = {
  title: "Untuk UMKM & Kreator — Pasar Lokal Pintar",
  description:
    "Diagnosa kesiapan usaha 30 detik, buka toko digital UMKM 0% komisi dengan 10 tema etalase, kolaborasi kreator lokal Semarang, dan asisten keputusan SAW.",
};

async function NavbarWithSession() {
  const session = await getSession();
  return <PublicNavbar currentUser={session} />;
}

async function UmkmHeroAndQuizLoader() {
  const [session, token, stats] = await Promise.all([
    getSession(),
    getAuthToken(),
    getDampakStats().catch(() => null),
  ]);

  let isUmkmVerified = false;
  if (session?.peran === "UMKM" && token) {
    const me = await getMe(token).catch(() => null);
    isUmkmVerified = me?.umkm?.statusVerifikasi === "TERVERIFIKASI";
  }

  const workspaceHref =
    session?.peran === "ADMIN"
      ? "/admin"
      : session?.peran === "KREATOR"
      ? "/kreator"
      : session?.peran === "UMKM"
      ? "/umkm"
      : null;

  const workspaceLabel =
    session?.peran === "ADMIN"
      ? "Buka Panel Kurasi"
      : session?.peran === "KREATOR"
      ? "Buka Studio Kreator"
      : "Buka Kokpit UMKM";

  return (
    <>
      <UmkmLandingHero
        metrics={{
          umkmCount: stats?.totalUmkmVerified ?? 19,
          kreatorCount: stats?.totalKreatorVerified ?? 10,
          keputusanCount: stats?.totalDecisions ?? 5,
        }}
        workspaceHref={workspaceHref}
        workspaceLabel={workspaceLabel}
      />
      <VisualReadinessQuiz
        userRole={session?.peran ?? null}
        isUmkmVerified={isUmkmVerified}
      />
    </>
  );
}

export default function UntukUmkmPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<PublicNavbarSkeleton />}>
        <NavbarWithSession />
      </Suspense>

      <main id="main" className="flex-1 pb-20 md:pb-0">
        <Suspense
          fallback={
            <>
              <UmkmLandingHero
                metrics={{ umkmCount: 19, kreatorCount: 10, keputusanCount: 5 }}
              />
              <VisualReadinessQuiz userRole={null} />
            </>
          }
        >
          <UmkmHeroAndQuizLoader />
        </Suspense>

        <HomepageTransformationProof />
        <StorefrontThemeShowcase />
        <StickyPillarDiptych />
        <LandingSawPlayground />
        <HowItWorksAndFaq />
      </main>

      <FooterMast />
    </div>
  );
}
