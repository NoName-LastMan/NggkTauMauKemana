import type { Metadata } from "next";
import { Suspense } from "react";
import { requireKreatorWorkspace } from "@/lib/auth/guards";
import { AppShell } from "@/components/layout/AppShell";
import { SkeletonRows } from "@/components/ui/StateViews";

export const metadata: Metadata = {
  title: "Ruang Kerja Kreator Lokal | Pasar Lokal Pintar",
  robots: { index: false, follow: false },
};

async function KreatorShell({ children }: { children: React.ReactNode }) {
  const { session } = await requireKreatorWorkspace();
  return <AppShell user={session}>{children}</AppShell>;
}

export default function KreatorWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={6} />
        </div>
      }
    >
      <KreatorShell>{children}</KreatorShell>
    </Suspense>
  );
}
