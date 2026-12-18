import type { Metadata } from "next";
import { Suspense } from "react";
import { getAuthToken, getSession } from "@/lib/auth/session";
import { getDampakStats, getMe } from "@/lib/api-client";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { UmkmLandingHero } from "@/components/landing/UmkmLandingHero";
import { UmkmOfferingsSection } from "@/components/landing/UmkmOfferingsSection";
import { VisualReadinessQuiz } from "@/components/kreator/VisualReadinessQuiz";
import { HomepageTransformationProof } from "@/components/landing/HomepageTransformationProof";
import { StorefrontThemeShowcase } from "@/components/landing/StorefrontThemeShowcase";
import { LandingSawPlayground } from "@/components/landing/LandingSawPlayground";
import { HowItWorksAndFaq } from "@/components/landing/HowItWorksAndFaq";

export const metadata: Metadata = {
  title: "Untuk UMKM & Kreator — Pasar Lokal Pintar",
  description:
    "Fasilitas gratis untuk UMKM Semarang: toko digital 0% komisi dengan 10 tema & QR kasir, kolaborasi kreator lokal, asisten keputusan SAW, dan diagnosa kesiapan usaha.",
};

async function NavbarWithSession() {
  const session = await getSession();
  return <PublicNavbar currentUser={session} />;
}

async function UmkmHeroLoader() {
  const [session, stats] = await Promise.all([
    getSession(),
    getDampakStats().catch(() => null),
  ]);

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
    <UmkmLandingHero
      metrics={{
        umkmCount: stats?.totalUmkmVerified ?? 19,
        kreatorCount: stats?.totalKreatorVerified ?? 10,
        keputusanCount: stats?.totalDecisions ?? 5,
      }}
      workspaceHref={workspaceHref}
      workspaceLabel={workspaceLabel}
    />
  );
}

async function ReadinessQuizLoader() {
  const [session, token] = await Promise.all([getSession(), getAuthToken()]);

  let isUmkmVerified = false;
  if (session?.peran === "UMKM" && token) {
    const me = await getMe(token).catch(() => null);
    isUmkmVerified = me?.umkm?.statusVerifikasi === "TERVERIFIKASI";
  }

  return (
    <VisualReadinessQuiz
      userRole={session?.peran ?? null}
      isUmkmVerified={isUmkmVerified}
    />
  );
}

export default function UntukUmkmPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<PublicNavbarSkeleton />}>
        <NavbarWithSession />
      </Suspense>

      <main id="main" className="flex-1">
        {/* 1. Hero & Ringkasan Nilai Utama */}
        <Suspense
          fallback={
            <UmkmLandingHero
              metrics={{ umkmCount: 19, kreatorCount: 10, keputusanCount: 5 }}
            />
          }
        >
          <UmkmHeroLoader />
        </Suspense>

        {/* 2. Penjelasan Gamblang: Apa yang Ditawarkan untuk UMKM */}
        <UmkmOfferingsSection />

        {/* 3. Bukti Nyata & Demo Interaktif dari Setiap Fasilitas */}
        <HomepageTransformationProof />
        <StorefrontThemeShowcase />
        <LandingSawPlayground />

        {/* 4. Cek Kesiapan Usaha 30 Detik */}
        <Suspense fallback={<VisualReadinessQuiz userRole={null} />}>
          <ReadinessQuizLoader />
        </Suspense>

        {/* 5. Alur Bergabung & FAQ */}
        <HowItWorksAndFaq />
      </main>

      <FooterMast />
    </div>
  );
}
