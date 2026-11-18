import * as React from "react";
import { Suspense } from "react";
import { getSession } from "@/lib/auth/session";
import { getDampakStats } from "@/lib/api-client";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { LandingHeroMotion } from "@/components/landing/LandingHeroMotion";
import { TaglineReveal } from "@/components/landing/TaglineReveal";
import { StickyPillarDiptych } from "@/components/landing/StickyPillarDiptych";
import { CategoryBentoGrid } from "@/components/landing/CategoryBentoGrid";
import { LandingSawPlayground } from "@/components/landing/LandingSawPlayground";
import { HowItWorksAndFaq } from "@/components/landing/HowItWorksAndFaq";

async function NavbarWithSession() {
  const session = await getSession();
  return <PublicNavbar currentUser={session} />;
}

async function HeroWithRealMetrics() {
  let umkmCount = 0;
  let kreatorCount = 0;
  let keputusanCount = 0;

  try {
    const stats = await getDampakStats();
    umkmCount = stats.totalUmkmVerified || 0;
    kreatorCount = stats.totalKreatorVerified || 0;
    keputusanCount = stats.totalDecisions || 0;
  } catch {
    // Fallback jika API sedang booting
  }

  return (
    <LandingHeroMotion
      metrics={{
        umkmCount,
        kreatorCount,
        keputusanCount,
      }}
    />
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="reading-spine" aria-hidden="true" />
      <Suspense fallback={<PublicNavbarSkeleton />}>
        <NavbarWithSession />
      </Suspense>

      <main id="main" className="flex-1">
        <Suspense
          fallback={
            <LandingHeroMotion metrics={{ umkmCount: 4, kreatorCount: 7, keputusanCount: 2 }} />
          }
        >
          <HeroWithRealMetrics />
        </Suspense>

        <TaglineReveal />
        <StickyPillarDiptych />
        <CategoryBentoGrid />
        <LandingSawPlayground />
        <HowItWorksAndFaq />
      </main>

      <FooterMast />
    </div>
  );
}
