import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ruang Kerja UMKM | Pasar Lokal Pintar",
  robots: { index: false, follow: false },
};

export default function UmkmWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

