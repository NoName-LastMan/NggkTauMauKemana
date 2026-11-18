import * as React from "react";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";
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
  const [umkmCount, kreatorCount, keputusanCount] = await Promise.all([
    prisma.umkm.count({ where: { statusVerifikasi: "TERVERIFIKASI" } }),
    prisma.kreator.count({ where: { statusVerifikasi: "TERVERIFIKASI" } }),
    prisma.logKeputusan.count(),
  ]);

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
