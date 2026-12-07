import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  Camera,
  CheckCircle,
  Clock,
  DeviceMobile,
  FilmSlate,
  PaintBrush,
  ShieldCheck,
  Sparkle,
  Star,
} from "@phosphor-icons/react/dist/ssr";
import { getSession } from "@/lib/auth/session";
import { getDampakStats, getJasaCatalog } from "@/lib/api-client";
import { PublicNavbar, PublicNavbarSkeleton } from "@/components/layout/PublicNavbar";
import { FooterMast } from "@/components/layout/FooterMast";
import { SkeletonRows } from "@/components/ui/StateViews";

function formatRupiah(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

const SERVICE_CATEGORIES = [
  {
    slug: "foto-produk",
    title: "Foto Produk",
    desc: "Foto menu kuliner, kemasan, & katalog bersih siap pakai.",
    icon: Camera,
  },
  {
    slug: "desain-logo-kemasan",
    title: "Logo & Kemasan",
    desc: "Identitas merek, stiker botol, dan desain pouch siap cetak.",
    icon: PaintBrush,
  },
  {
    slug: "konten-promosi",
    title: "Konten Promosi",
    desc: "Video Reels pendek, desain feed, & caption jualan lokal.",
    icon: FilmSlate,
  },
  {
    slug: "katalog-profil-digital",
    title: "Katalog Digital",
    desc: "Menu QR kasir & katalog PDF rapi siap kirim ke pelanggan.",
    icon: DeviceMobile,
  },
];

async function HomeContent() {
  await connection();
  const [session, stats, jasaList] = await Promise.all([
    getSession(),
    getDampakStats().catch(() => null),
    getJasaCatalog().catch(() => []),
  ]);

  const umkmCount = stats?.totalUmkmTerverifikasi ?? stats?.totalUmkmVerified ?? 0;
  const kreatorCount = stats?.totalKreatorTerverifikasi ?? stats?.totalKreatorVerified ?? 0;
  const selesaiCount = stats?.totalKolaborasiSelesai ?? stats?.collaborationStats?.completed ?? 0;
  const featuredGigs = jasaList.slice(0, 6);

  return (
    <>
      <PublicNavbar currentUser={session} />

      <main id="main" className="flex-1">
        {/* 1. Hero — 1 Identitas Sangat Jelas */}
        <section className="bg-studio-hero border-b border-[var(--color-rule)] py-14 lg:py-20">
          <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)] text-xs font-bold">
                <ShieldCheck size={15} weight="fill" aria-hidden="true" />
                <span>Platform Bantu UMKM Naik Level &bull; 0% Komisi</span>
              </span>

              <h1 className="heading-1 text-[var(--color-ink)] leading-[1.08] max-w-[18ch]">
                Bantu UMKM naik level bersama{" "}
                <span className="text-[var(--color-accent)]">kreator lokal.</span>
              </h1>

              <p className="body-3 text-[var(--color-ink-2)] max-w-[54ch]">
                Bukan sekadar tempat jualan barang. Temukan fotografer produk, desainer logo &amp;
                kemasan, hingga pembuat konten lokal terverifikasi agar usahamu tampil profesional
                dan lebih dipercaya pembeli.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/jasa" className="btn btn--primary btn--lg no-underline">
                  <span>Saya UMKM — Cari Jasa</span>
                  <ArrowRight size={17} weight="bold" aria-hidden="true" />
                </Link>
                <Link href="/daftar?peran=KREATOR" className="btn btn--secondary btn--lg no-underline">
                  <span>Saya Kreator — Tawarkan Jasa</span>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 max-w-md border-t border-[var(--color-rule)]">
                <div>
                  <p className="heading-3 text-[var(--color-ink)] num">{umkmCount}</p>
                  <p className="caption-4 text-[var(--color-muted)]">UMKM Bergabung</p>
                </div>
                <div>
                  <p className="heading-3 text-[var(--color-ink)] num">{kreatorCount}</p>
                  <p className="caption-4 text-[var(--color-muted)]">Kreator Terverifikasi</p>
                </div>
                <div>
                  <p className="heading-3 text-[var(--color-ink)] num">{selesaiCount}</p>
                  <p className="caption-4 text-[var(--color-muted)]">Kolaborasi Selesai</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="card overflow-hidden shadow-[var(--shadow-float)]">
                <div className="relative h-64 sm:h-72 bg-[var(--color-paper-2)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/creator-studio-session.jpg"
                    alt="Sesi foto produk UMKM bersama kreator lokal"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-4 bottom-4 rounded-xl bg-[var(--att-midnight)]/92 text-white p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[var(--att-rose)]">
                        Hasil Nyata Naik Level
                      </p>
                      <p className="text-xs text-white/90">
                        Foto produk &amp; kemasan rapi mulai Rp 140 rb
                      </p>
                    </div>
                    <Sparkle size={20} weight="fill" className="text-[var(--att-rose)] shrink-0" />
                  </div>
                </div>
                <div className="p-4 bg-[var(--color-paper-elevated)] grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[var(--color-paper-2)]">
                    <p className="font-bold text-[var(--color-ink)]">Untuk UMKM</p>
                    <p className="text-[var(--color-ink-2)] mt-0.5">
                      Pesan paket atau buat brief sesuai budget.
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--color-paper-2)]">
                    <p className="font-bold text-[var(--color-ink)]">Untuk Kreator</p>
                    <p className="text-[var(--color-ink-2)] mt-0.5">
                      Jual paket jasa &amp; lamar brief UMKM sekitar.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. 4 Kategori Jasa Utama */}
        <section className="py-12 lg:py-16 border-b border-[var(--color-rule)]">
          <div className="container-page space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="heading-3 text-[var(--color-ink)]">
                  Butuh bantuan apa untuk usahamu?
                </h2>
                <p className="body-5 text-[var(--color-ink-2)]">
                  Pilih kategori layanan yang paling dibutuhkan sekarang.
                </p>
              </div>
              <Link
                href="/jasa"
                className="inline-flex items-center gap-1.5 body-5 font-bold text-[var(--color-accent)] no-underline"
              >
                <span>Lihat semua paket jasa</span>
                <ArrowRight size={15} weight="bold" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {SERVICE_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <Link
                    key={cat.slug}
                    href={`/jasa?kategori=${cat.slug}`}
                    className="card p-5 no-underline hover:border-[var(--color-accent)] transition-colors flex flex-col justify-between gap-4 group"
                  >
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-accent-subtle)] text-[var(--color-accent)]">
                      <Icon size={22} weight="duotone" aria-hidden="true" />
                    </span>
                    <div className="space-y-1">
                      <h3 className="title-3 text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">
                        {cat.title}
                      </h3>
                      <p className="caption-4 text-[var(--color-ink-2)]">{cat.desc}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Cuplikan Paket Jasa Aktif */}
        <section className="py-12 lg:py-16 bg-[var(--color-paper-2)]/40 border-b border-[var(--color-rule)]">
          <div className="container-page space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="heading-3 text-[var(--color-ink)]">Paket Jasa Siap Pesan</h2>
                <p className="body-5 text-[var(--color-ink-2)]">
                  Harga transparan, estimasi jelas, langsung dikerjakan kreator lokal terverifikasi.
                </p>
              </div>
              <Link href="/jasa" className="btn btn--secondary btn--sm no-underline shrink-0">
                <span>Buka Katalog Lengkap</span>
                <ArrowRight size={14} weight="bold" aria-hidden="true" />
              </Link>
            </div>

            {featuredGigs.length === 0 ? (
              <div className="card p-8 text-center body-5 text-[var(--color-muted)]">
                Katalog paket jasa sedang dimuat. Silakan buka halaman Katalog Jasa.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {featuredGigs.map((item) => {
                  const thumb =
                    item.kreator?.portofolio?.[0]?.gambar || "/images/creator-studio-session.jpg";
                  return (
                    <article
                      key={item.id}
                      className="card overflow-hidden flex flex-col justify-between hover:border-[var(--color-accent)] transition-colors"
                    >
                      <div>
                        <div className="h-40 bg-[var(--color-paper-2)] overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={thumb}
                            alt={item.judul}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="p-4 space-y-2">
                          <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-muted)]">
                            <span className="font-semibold text-[var(--color-ink-2)] truncate">
                              {item.kreator?.namaStudio || "Kreator Lokal"}
                            </span>
                            <span className="inline-flex items-center gap-1 font-bold text-[var(--color-ink)] num">
                              <Star size={13} weight="fill" className="text-amber-500" />
                              {(item.kreator?.ratingHistori ?? 4.5).toFixed(1)}
                            </span>
                          </div>
                          <h3 className="title-3 text-[var(--color-ink)] line-clamp-2">
                            {item.judul}
                          </h3>
                          <p className="caption-4 text-[var(--color-muted)] inline-flex items-center gap-1">
                            <Clock size={13} weight="bold" />
                            Estimasi {item.estimasiHari} hari kerja
                          </p>
                        </div>
                      </div>
                      <div className="px-4 py-3 border-t border-[var(--color-rule)] flex items-center justify-between">
                        <p className="body-4 font-extrabold text-[var(--color-ink)] num">
                          {formatRupiah(item.harga)}
                        </p>
                        <Link
                          href={`/jasa/${item.kreatorId}?paket=${encodeURIComponent(item.id)}`}
                          className="btn btn--primary btn--sm no-underline"
                        >
                          Pesan
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* 4. Cara Kerja 3 Langkah (#cara-kerja) */}
        <section id="cara-kerja" className="py-12 lg:py-16">
          <div className="container-page space-y-8">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
                Alur Sederhana
              </p>
              <h2 className="heading-3 text-[var(--color-ink)]">
                3 langkah bantu usahamu naik kelas
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  step: "01",
                  title: "Pilih Paket atau Tulis Brief",
                  desc: "UMKM bisa langsung pesan paket jasa dari katalog atau menulis brief kebutuhan & anggaran sendiri.",
                },
                {
                  step: "02",
                  title: "Pilih Kreator Paling Cocok",
                  desc: "Gunakan tombol Urutkan Paling Cocok untuk membandingkan harga, kecepatan, dan rating secara otomatis.",
                },
                {
                  step: "03",
                  title: "Koordinasi WA & Beri Ulasan",
                  desc: "Diskusi langsung lewat WhatsApp tanpa potongan komisi, lalu tandai selesai & beri rating setelah karya diterima.",
                },
              ].map((item) => (
                <div key={item.step} className="card p-6 space-y-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[var(--color-accent)] bg-[var(--color-accent-subtle)] px-2.5 py-1 rounded-full">
                    <CheckCircle size={14} weight="fill" />
                    Langkah {item.step}
                  </span>
                  <h3 className="title-3 text-[var(--color-ink)]">{item.title}</h3>
                  <p className="body-6 text-[var(--color-ink-2)]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense
        fallback={
          <>
            <PublicNavbarSkeleton />
            <main className="flex-1 container-page py-12">
              <SkeletonRows rows={6} />
            </main>
          </>
        }
      >
        <HomeContent />
      </Suspense>
      <FooterMast />
    </div>
  );
}
