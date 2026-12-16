import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAuth } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import { getAdminDashboard } from "@/lib/api-client";
import { AppShell } from "@/components/layout/AppShell";
import { WorkspaceGreetingBanner } from "@/components/ui/BentoDashboardWidgets";
import {
  AdminPanelClient,
  type AdminKategoriItem,
  type AdminKreatorItem,
  type AdminLayananItem,
  type AdminLokasiItem,
  type AdminUmkmItem,
} from "@/components/admin/AdminPanelClient";
import { SkeletonRows } from "@/components/ui/StateViews";

export const metadata: Metadata = {
  title: "Panel Kurasi & Master Admin | Pasar Lokal Pintar",
  robots: { index: false, follow: false },
};

async function AdminPanelContent() {
  const session = await requireAuth(["ADMIN"]);
  const token = (await getAuthToken()) || "";

  const data = await getAdminDashboard(token).catch(() => ({
    umkms: [],
    kreators: [],
    kategoris: [],
    lokasis: [],
    permintaanStats: { totalBrief: 0, paketLangsung: 0, selesai: 0 },
  }));

  const umkmList: AdminUmkmItem[] = (data.umkms || []).map((u) => ({
    id: u.id,
    namaUsaha: u.namaUsaha,
    namaPemilik: u.pengguna?.nama || u.namaUsaha,
    email: u.pengguna?.email || "-",
    deskripsi: u.deskripsi,
    kategoriNama: u.kategori?.nama || "-",
    lokasiNama: u.lokasi?.nama || "-",
    kontak: u.kontak,
    fotoSampul: u.fotoSampul,
    statusVerifikasi: u.statusVerifikasi,
    catatanAdmin: u.catatanAdmin,
  }));

  const kreatorList: AdminKreatorItem[] = (data.kreators || []).map((k) => ({
    id: k.id,
    namaStudio: k.namaStudio,
    namaPemilik: k.pengguna?.nama || k.namaStudio,
    email: k.pengguna?.email || "-",
    bio: k.bio,
    kategoriNama: k.kategori?.nama || "-",
    lokasiNama: k.lokasi?.nama || "-",
    hargaMulai: k.hargaMulai,
    estimasiHari: k.estimasiHari,
    kontak: k.kontak,
    statusVerifikasi: k.statusVerifikasi,
    catatanAdmin: k.catatanAdmin,
    jumlahPortofolio: k.portofolio?.length || 0,
    jumlahLayanan: k.layanan?.length || 0,
  }));

  const layananList: AdminLayananItem[] = (data.kreators || []).flatMap((k) =>
    (k.layanan || []).map((l) => ({
      id: l.id,
      judul: l.judul,
      deskripsi: l.deskripsi,
      harga: l.harga,
      estimasiHari: l.estimasiHari,
      aktif: l.aktif,
      kreatorId: k.id,
      kreatorNama: k.namaStudio,
      kreatorStatus: k.statusVerifikasi,
      kategoriNama: k.kategori?.nama || "-",
    }))
  );

  const kategoriList: AdminKategoriItem[] = (data.kategoris || []).map((k) => ({
    id: k.id,
    nama: k.nama,
    slug: k.slug,
    untuk: k.untuk === "KREATOR" ? "KREATOR" : "UMKM",
    terpakaiCount: Number(k.terpakaiCount ?? 0),
  }));

  const lokasiList: AdminLokasiItem[] = (data.lokasis || []).map((l) => ({
    id: l.id,
    nama: l.nama,
    kota: l.kota,
    terpakaiCount: Number(l.terpakaiCount ?? 0),
  }));

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <WorkspaceGreetingBanner
          userName={session.nama}
          headline="Panel Kurasi & Master Ekosistem"
          badgeText="Kurator Kota Semarang"
          subtitle="Verifikasi pendaftaran UMKM serta kreator jasa, moderasi paket layanan publik, dan pantau keseimbangan ekosistem per kecamatan."
          quote="Kurasi yang cermat menjaga kepercayaan UMKM dan kreator lokal."
          actionLabel="Laporan Dampak SDG 8"
          actionHref="/dampak"
        />

        <AdminPanelClient
          umkmList={umkmList}
          kreatorList={kreatorList}
          layananList={layananList}
          kategoriList={kategoriList}
          lokasiList={lokasiList}
          permintaanStats={
            data.permintaanStats ?? { totalBrief: 0, paketLangsung: 0, selesai: 0 }
          }
        />
      </div>
    </AppShell>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={6} />
        </div>
      }
    >
      <AdminPanelContent />
    </Suspense>
  );
}
