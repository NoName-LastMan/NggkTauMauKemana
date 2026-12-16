import type { Metadata } from "next";
import { Suspense } from "react";
import { getSession } from "@/lib/auth/session";
import { getDampakStats } from "@/lib/api-client";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { UmkmLandingHero } from "@/components/landing/UmkmLandingHero";
import { HomepageTransformationProof } from "@/components/landing/HomepageTransformationProof";
import { StorefrontThemeShowcase } from "@/components/landing/StorefrontThemeShowcase";
import { StickyPillarDiptych } from "@/components/landing/StickyPillarDiptych";
import { LandingSawPlayground } from "@/components/landing/LandingSawPlayground";
import { HowItWorksAndFaq } from "@/components/landing/HowItWorksAndFaq";

export const metadata: Metadata = {
  title: "Untuk UMKM & Kreator — Pasar Lokal Pintar",
  description:
    "Buka toko digital UMKM 0% komisi tanpa coding, pilih 10 tema etalase, kolaborasi dengan kreator lokal Semarang, dan gunakan asisten keputusan SAW.",
};

async function NavbarWithSession() {
  const session = await getSession();
  return <PublicNavbar currentUser={session} />;
}

async function UmkmHeroWithData() {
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

  return (
    <UmkmLandingHero
      metrics={{
        umkmCount: stats?.totalUmkmVerified ?? 21,
        kreatorCount: stats?.totalKreatorVerified ?? 12,
        keputusanCount: stats?.totalDecisions ?? 5,
      }}
      workspaceHref={workspaceHref}
    />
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
            <UmkmLandingHero
              metrics={{ umkmCount: 21, kreatorCount: 12, keputusanCount: 5 }}
            />
          }
        >
          <UmkmHeroWithData />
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

