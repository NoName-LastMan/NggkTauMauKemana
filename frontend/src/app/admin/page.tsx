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
  type AdminLokasiItem,
  type AdminProdukItem,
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
    produk: [],
    kategoris: [],
    lokasis: [],
  }));

  const umkmList: AdminUmkmItem[] = (data.umkms || []).map((u) => {
    const prices = (u.produk || []).map((p) => p.harga).filter((h) => h > 0);
    return {
      id: u.id,
      slug: u.slug,
      namaUsaha: u.namaUsaha,
      namaPemilik: u.pengguna?.nama || u.namaUsaha,
      email: u.pengguna?.email || "-",
      deskripsi: u.deskripsi,
      kategoriNama: u.kategori?.nama || "-",
      lokasiNama: u.lokasi?.nama || "-",
      jamBuka: u.jamBuka || "08.00 - 20.00 WIB",
      kontak: u.kontak,
      fotoSampul: u.fotoSampul,
      statusVerifikasi: u.statusVerifikasi,
      catatanAdmin: u.catatanAdmin,
      jumlahProduk: u.produkCount ?? u.produk?.length ?? 0,
      hargaMulai: prices.length > 0 ? Math.min(...prices) : null,
    };
  });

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
  }));

  const produkList: AdminProdukItem[] = (data.produk || []).map((p) => ({
    id: p.id,
    nama: p.nama,
    harga: p.harga,
    tersedia: p.tersedia,
    umkmNama: p.umkm?.namaUsaha || "-",
    umkmSlug: p.umkm?.slug || "",
    umkmStatus: p.umkm?.statusVerifikasi || "TERVERIFIKASI",
  }));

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
          subtitle="Verifikasi pendaftaran UMKM serta kreator jasa, moderasi produk publik, dan pantau keseimbangan ekosistem per kecamatan."
          quote="Kurasi yang cermat menjaga kepercayaan warga pada pelaku usaha lokal."
          actionLabel="Laporan Dampak SDG 8"
          actionHref="/dampak"
        />

        <AdminPanelClient
          umkmList={umkmList}
          kreatorList={kreatorList}
          produkList={produkList}
          kategoriList={kategoriList}
          lokasiList={lokasiList}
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
