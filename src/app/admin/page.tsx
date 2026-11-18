import { Suspense } from "react";
import { requireAuth } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import {
  AdminPanelClient,
  type AdminKategoriItem,
  type AdminKreatorItem,
  type AdminLokasiItem,
  type AdminProdukItem,
  type AdminUmkmItem,
} from "@/components/admin/AdminPanelClient";
import { SkeletonRows } from "@/components/ui/StateViews";

async function AdminPanelContent() {
  const session = await requireAuth(["ADMIN"]);

  const [umkmRows, kreatorRows, produkRows, kategoriRows, lokasiRows] = await Promise.all([
    prisma.umkm.findMany({
      include: {
        pengguna: { select: { nama: true, email: true } },
        kategori: { select: { nama: true } },
        lokasi: { select: { nama: true } },
        _count: { select: { produk: true } },
      },
      orderBy: [{ statusVerifikasi: "asc" }, { dibuatPada: "desc" }],
    }),
    prisma.kreator.findMany({
      include: {
        pengguna: { select: { nama: true, email: true } },
        kategori: { select: { nama: true } },
        lokasi: { select: { nama: true } },
        _count: { select: { portofolio: true } },
      },
      orderBy: [{ statusVerifikasi: "asc" }, { dibuatPada: "desc" }],
    }),
    prisma.produk.findMany({
      include: {
        umkm: { select: { namaUsaha: true, slug: true, statusVerifikasi: true } },
      },
      orderBy: { dibuatPada: "desc" },
    }),
    prisma.kategori.findMany({
      include: { _count: { select: { umkm: true, kreator: true } } },
      orderBy: [{ untuk: "asc" }, { nama: "asc" }],
    }),
    prisma.lokasi.findMany({
      include: { _count: { select: { umkm: true, kreator: true } } },
      orderBy: { nama: "asc" },
    }),
  ]);

  const umkmList: AdminUmkmItem[] = umkmRows.map((u) => ({
    id: u.id,
    slug: u.slug,
    namaUsaha: u.namaUsaha,
    namaPemilik: u.pengguna.nama,
    email: u.pengguna.email,
    deskripsi: u.deskripsi,
    kategoriNama: u.kategori.nama,
    lokasiNama: u.lokasi.nama,
    kontak: u.kontak,
    fotoSampul: u.fotoSampul,
    statusVerifikasi: u.statusVerifikasi,
    catatanAdmin: u.catatanAdmin,
    jumlahProduk: u._count.produk,
  }));

  const kreatorList: AdminKreatorItem[] = kreatorRows.map((k) => ({
    id: k.id,
    namaStudio: k.namaStudio,
    namaPemilik: k.pengguna.nama,
    email: k.pengguna.email,
    bio: k.bio,
    kategoriNama: k.kategori.nama,
    lokasiNama: k.lokasi.nama,
    hargaMulai: k.hargaMulai,
    estimasiHari: k.estimasiHari,
    kontak: k.kontak,
    statusVerifikasi: k.statusVerifikasi,
    catatanAdmin: k.catatanAdmin,
    jumlahPortofolio: k._count.portofolio,
  }));

  const produkList: AdminProdukItem[] = produkRows.map((p) => ({
    id: p.id,
    nama: p.nama,
    harga: p.harga,
    tersedia: p.tersedia,
    umkmNama: p.umkm.namaUsaha,
    umkmSlug: p.umkm.slug,
    umkmStatus: p.umkm.statusVerifikasi,
  }));

  const kategoriList: AdminKategoriItem[] = kategoriRows.map((k) => ({
    id: k.id,
    nama: k.nama,
    slug: k.slug,
    untuk: k.untuk === "KREATOR" ? "KREATOR" : "UMKM",
    terpakaiCount: k._count.umkm + k._count.kreator,
  }));

  const lokasiList: AdminLokasiItem[] = lokasiRows.map((l) => ({
    id: l.id,
    nama: l.nama,
    kota: l.kota,
    terpakaiCount: l._count.umkm + l._count.kreator,
  }));

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <div className="border-b border-[var(--color-rule)] pb-5 space-y-1.5">
          <h1 className="heading-3 text-[var(--color-ink)]">Panel Kurasi & Master Admin</h1>
          <p className="body-6 text-[var(--color-ink-2)] max-w-[65ch]">
            Verifikasi pendaftaran UMKM serta kreator jasa, moderasi produk publik, dan kelola
            referensi kategori maupun wilayah kecamatan.
          </p>
        </div>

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

