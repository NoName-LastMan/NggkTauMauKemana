import * as React from "react";
import { Suspense } from "react";
import { getSession } from "@/lib/auth/session";
import { getDampakStats, getEtalaseList } from "@/lib/api-client";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { LandingHeroMotion } from "@/components/landing/LandingHeroMotion";
import { FeaturedStorefronts } from "@/components/landing/FeaturedStorefronts";
import { WeeklyFeaturedProducts } from "@/components/landing/WeeklyFeaturedProducts";
import { HomepageTransformationProof } from "@/components/landing/HomepageTransformationProof";
import { StorefrontThemeShowcase } from "@/components/landing/StorefrontThemeShowcase";
import { StickyPillarDiptych } from "@/components/landing/StickyPillarDiptych";
import { LandingSawPlayground } from "@/components/landing/LandingSawPlayground";
import { HowItWorksAndFaq } from "@/components/landing/HowItWorksAndFaq";

async function NavbarWithSession() {
  const session = await getSession();
  return <PublicNavbar currentUser={session} />;
}

async function HeroAndFeaturedStorefronts() {
  const [stats, umkms] = await Promise.all([
    getDampakStats().catch(() => null),
    getEtalaseList().catch(() => []),
  ]);

  const umkmCount = stats?.totalUmkmVerified ?? umkms.length;
  const kreatorCount = stats?.totalKreatorVerified ?? 12;
  const keputusanCount = stats?.totalDecisions ?? 5;

  return (
    <>
      <LandingHeroMotion
        metrics={{
          umkmCount,
          kreatorCount,
          keputusanCount,
        }}
      />
      <WeeklyFeaturedProducts items={umkms} />
      <FeaturedStorefronts items={umkms} />
    </>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<PublicNavbarSkeleton />}>
        <NavbarWithSession />
      </Suspense>

      <main id="main" className="flex-1">
        <Suspense
          fallback={
            <LandingHeroMotion metrics={{ umkmCount: 21, kreatorCount: 12, keputusanCount: 5 }} />
          }
        >
          <HeroAndFeaturedStorefronts />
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
