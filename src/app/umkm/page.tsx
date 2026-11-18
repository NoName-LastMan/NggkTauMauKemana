import { Suspense } from "react";
import Link from "next/link";
import {
  Storefront,
  Palette,
  Package,
  ClockCounterClockwise,
  CheckCircle,
  Clock,
  ArrowUpRight,
  Eye,
} from "@phosphor-icons/react/dist/ssr";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { SkeletonRows } from "@/components/ui/StateViews";

async function UmkmDashboardContent() {
  const { session, umkm } = await requireUmkmWorkspace();

  const [produkCount, permintaanList, supplierCount, recentLogs] = await Promise.all([
    prisma.produk.count({ where: { umkmId: umkm.id } }),
    prisma.permintaanJasa.findMany({
      where: { umkmId: umkm.id },
      include: { kreatorTerpilih: { select: { namaStudio: true } } },
      orderBy: { dibuatPada: "desc" },
      take: 4,
    }),
    prisma.supplier.count({ where: { umkmId: umkm.id } }),
    prisma.logKeputusan.findMany({
      where: { penggunaId: session.userId },
      orderBy: { waktu: "desc" },
      take: 3,
    }),
  ]);

  return (
    <AppShell user={session}>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--color-rule)] pb-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="heading-3 text-[var(--color-ink)]">{umkm.namaUsaha}</h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] caption-4">
                {umkm.statusVerifikasi === "TERVERIFIKASI" ? (
                  <>
                    <CheckCircle size={14} weight="regular" className="text-[var(--color-accent)]" />
                    <span>Etalase Publik Aktif</span>
                  </>
                ) : (
                  <>
                    <Clock size={14} weight="regular" className="text-[var(--color-amber)]" />
                    <span>Menunggu Verifikasi Admin</span>
                  </>
                )}
              </span>
            </div>
            <p className="body-6 text-[var(--color-ink-2)]">
              {umkm.kategori.nama} / {umkm.lokasi.nama} / Buka {umkm.jamBuka}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {umkm.statusVerifikasi === "TERVERIFIKASI" && (
              <Button href={`/etalase/${umkm.slug}`} variant="secondary" size="md">
                <Eye size={18} weight="regular" aria-hidden="true" />
                <span>Pratinjau Etalase Publik</span>
              </Button>
            )}
            <Button href="/umkm/kreator/permintaan-baru" variant="primary" size="md">
              <Palette size={18} weight="regular" aria-hidden="true" />
              <span>Cari Kreator Lokal (SAW)</span>
            </Button>
          </div>
        </div>

        {/* Summary Operational Metrics (real DB figures) */}
        <section aria-label="Ringkasan operasional UMKM" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-1">
            <p className="caption-4">Produk di Etalase</p>
            <p className="heading-4 font-mono num text-[var(--color-ink)]">{produkCount}</p>
            <Link href="/umkm/etalase" className="caption-4 text-[var(--color-accent)] hover:underline inline-block">
              Kelola produk &amp; QR
            </Link>
          </div>

          <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-1">
            <p className="caption-4">Kunjungan Etalase (FR-15)</p>
            <p className="heading-4 font-mono num text-[var(--color-ink)]">{umkm.jumlahKunjungan}</p>
            <Link href="/umkm/etalase" className="caption-4 text-[var(--color-accent)] hover:underline inline-block">
              Bagikan tautan publik
            </Link>
          </div>

          <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-1">
            <p className="caption-4">Alternatif Supplier</p>
            <p className="heading-4 font-mono num text-[var(--color-ink)]">{supplierCount}</p>
            <Link href="/umkm/supplier/rekomendasi" className="caption-4 text-[var(--color-accent)] hover:underline inline-block">
              Hitung rekomendasi SAW
            </Link>
          </div>

          <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-1">
            <p className="caption-4">Keputusan Tersimpan</p>
            <p className="heading-4 font-mono num text-[var(--color-ink)]">{recentLogs.length}</p>
            <Link href="/umkm/riwayat" className="caption-4 text-[var(--color-accent)] hover:underline inline-block">
              Buka riwayat lengkap
            </Link>
          </div>
        </section>

        {/* Active Creator Requests & Latest Decisions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-3">
              <h2 className="title-2 text-[var(--color-ink)]">Permintaan Jasa Kreator Aktif</h2>
              <Link
                href="/umkm/kreator/permintaan-baru"
                className="body-5 text-[var(--color-accent)] hover:underline"
              >
                Buat permintaan baru
              </Link>
            </div>

            {permintaanList.length === 0 ? (
              <p className="body-6 text-[var(--color-muted)] py-4">
                Belum ada permintaan jasa kreator. Ajukan kebutuhan desain logo, foto produk, atau
                konten promosi untuk mendapatkan rekomendasi SAW.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--color-rule)]">
                {permintaanList.map((req) => (
                  <li key={req.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="body-4 text-[var(--color-ink)]">{req.kategoriJasa}</span>
                        <span className="px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-paper-2)] caption-4">
                          {req.status}
                        </span>
                      </div>
                      <p className="body-6 text-[var(--color-ink-2)] line-clamp-1">{req.deskripsi}</p>
                      {req.kreatorTerpilih && (
                        <p className="caption-4 text-[var(--color-accent)]">
                          Dipilih: {req.kreatorTerpilih.namaStudio}
                        </p>
                      )}
                    </div>

                    <Link
                      href={`/umkm/kreator/rekomendasi/${req.id}`}
                      className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-[var(--radius-input)] border border-[var(--color-rule-2)] body-5 text-[var(--color-ink)] no-underline hover:bg-[var(--color-paper-2)] shrink-0"
                    >
                      <span>Buka Hasil SAW</span>
                      <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="lg:col-span-5 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-3">
              <h2 className="title-2 text-[var(--color-ink)]">Keputusan Terbaru</h2>
              <Link href="/umkm/riwayat" className="body-5 text-[var(--color-accent)] hover:underline">
                Semua riwayat
              </Link>
            </div>

            {recentLogs.length === 0 ? (
              <p className="body-6 text-[var(--color-muted)] py-4">
                Belum ada keputusan yang ditetapkan.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--color-rule)]">
                {recentLogs.map((log) => (
                  <li key={log.id} className="py-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="caption-4 px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-paper-2)]">
                        {log.jenis === "KREATOR" ? "Bursa Kreator" : "Supplier"}
                      </span>
                      <time className="caption-4 num">
                        {new Date(log.waktu).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </time>
                    </div>
                    <p className="body-4 text-[var(--color-ink)]">{log.pilihanAkhir}</p>
                    <p className="caption-4">
                      {log.berbedaDariSaran
                        ? `Berbeda dari saran teratas (${log.rekomendasiSistem})`
                        : "Sesuai rekomendasi teratas SAW"}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            <div className="pt-2 border-t border-[var(--color-rule)] grid grid-cols-2 gap-2">
              <Button href="/umkm/supplier" variant="secondary" size="sm">
                <Package size={16} weight="regular" aria-hidden="true" />
                <span>Kelola Supplier</span>
              </Button>
              <Button href="/umkm/stok" variant="secondary" size="sm">
                <ClockCounterClockwise size={16} weight="regular" aria-hidden="true" />
                <span>Estimasi Stok</span>
              </Button>
            </div>
          </section>
        </div>

        {/* Quick shortcut strip */}
        <section className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Storefront size={22} weight="regular" aria-hidden="true" className="text-[var(--color-accent)] shrink-0 mt-0.5" />
            <div>
              <h2 className="title-3 text-[var(--color-ink)]">Bagikan Etalase Lewat QR Code Gerai</h2>
              <p className="body-6 text-[var(--color-ink-2)]">
                Unduh gambar QR Code untuk ditempel di meja kasir atau kemasan agar pembeli mudah
                menemukan katalog Anda.
              </p>
            </div>
          </div>
          <Button href="/umkm/etalase" variant="secondary" size="md">
            Buka Studio QR Code
          </Button>
        </section>
      </div>
    </AppShell>
  );
}

export default function UmkmHomePage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={5} />
        </div>
      }
    >
      <UmkmDashboardContent />
    </Suspense>
  );
}

