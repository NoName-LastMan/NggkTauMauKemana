"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowsOutSimple,
  CalendarCheck,
  CaretLeft,
  CaretRight,
  CheckCircle,
  Clock,
  MapPin,
  Package,
  Palette,
  ShieldCheck,
  Star,
  Storefront,
  WarningCircle,
  WhatsappLogo,
} from "@phosphor-icons/react";
import type { ApiKreatorPublicDetail } from "@/lib/api-client";
import type { UserRole } from "@/lib/auth/token";
import { BentoCard } from "@/components/ui/BentoDashboardWidgets";
import { DialogModal } from "@/components/ui/DialogModal";
import { buildWhatsAppOrderHref, formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";

interface KreatorDetailClientProps {
  detail: ApiKreatorPublicDetail;
  userRole: UserRole | null;
  umkmVerificationStatus?: "MENUNGGU" | "TERVERIFIKASI" | "DITOLAK" | null;
  isOwnStudio?: boolean;
  initialPaketId?: string;
}

const GUARANTEES = [
  "0% potongan komisi — seluruh anggaran masuk langsung ke kreator lokal.",
  "Rincian hasil kerja (deliverables), estimasi hari, dan jatah revisi tertulis jelas.",
  "Tersedia MoU kesepakatan kerja 1-halaman siap cetak dari ruang kerja UMKM.",
];

export function KreatorDetailClient({
  detail,
  userRole,
  umkmVerificationStatus = null,
  isOwnStudio = false,
  initialPaketId = "",
}: KreatorDetailClientProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const { kreator, totalSelesai, ulasan } = detail;
  const packages = React.useMemo(
    () => (kreator.layanan || []).filter((l) => l.aktif !== false),
    [kreator.layanan]
  );
  const portfolio = React.useMemo(() => kreator.portofolio || [], [kreator.portofolio]);

  const [selectedPkgId, setSelectedPkgId] = React.useState<string>(() => {
    if (initialPaketId && packages.some((p) => p.id === initialPaketId)) {
      return initialPaketId;
    }
    return packages[0]?.id || "";
  });

  const [lightboxIdx, setLightboxIdx] = React.useState<number | null>(null);

  const selectedPackage = React.useMemo(
    () => packages.find((p) => p.id === selectedPkgId) || packages[0] || null,
    [packages, selectedPkgId]
  );

  // Keyboard navigation inside Portfolio Lightbox
  React.useEffect(() => {
    if (lightboxIdx === null || portfolio.length <= 1) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setLightboxIdx((prev) => (prev === null ? 0 : (prev + 1) % portfolio.length));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setLightboxIdx((prev) =>
          prev === null ? 0 : (prev - 1 + portfolio.length) % portfolio.length
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, portfolio.length]);

  const activeHarga = selectedPackage ? selectedPackage.harga : kreator.hargaMulai;
  const activeHari = selectedPackage ? selectedPackage.estimasiHari : kreator.estimasiHari;
  const activeJudul = selectedPackage
    ? selectedPackage.judul
    : `Jasa ${kreator.kategori?.nama || "Kreatif"} Studio`;
  const activeDeliverables = selectedPackage
    ? selectedPackage.deliverables
    : `Layanan ${kreator.kategori?.nama || "kreatif"} sesuai kebutuhan usaha Anda`;

  const briefPrefillHref = React.useMemo(() => {
    const params = new URLSearchParams();
    if (kreator.kategori?.nama) params.set("kategori", kreator.kategori.nama);
    params.set("anggaran", String(activeHarga));
    params.set("tenggat", String(activeHari));
    params.set("studio", kreator.id);
    params.set("studioNama", kreator.namaStudio);
    if (selectedPackage) {
      params.set("paket", selectedPackage.judul);
      params.set("deliverables", selectedPackage.deliverables);
    }
    return `/umkm/kreator/permintaan-baru?${params.toString()}`;
  }, [kreator, activeHarga, activeHari, selectedPackage]);

  const waHref = buildWhatsAppOrderHref(
    kreator.kontak,
    `Halo ${kreator.namaStudio}, saya melihat paket "${activeJudul}" (${formatRupiah(
      activeHarga
    )}, estimasi ${activeHari} hari) di Pasar Lokal Pintar. Saya ingin berdiskusi untuk kebutuhan UMKM saya.`
  );

  const activePortfolio = lightboxIdx !== null ? portfolio[lightboxIdx] || null : null;

  return (
    <div className="space-y-8">
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/kreator-lokal"
          className="inline-flex items-center gap-1.5 min-h-[38px] body-5 font-semibold text-[var(--color-ink-2)] hover:text-[var(--color-accent)] no-underline transition-colors"
        >
          <ArrowLeft size={16} weight="bold" aria-hidden="true" />
          <span>Kembali ke Galeri Kreator</span>
        </Link>

        {isOwnStudio && (
          <Link
            href="/kreator?tab=studio"
            className="btn btn--secondary btn--sm no-underline"
          >
            <Palette size={15} weight="duotone" aria-hidden="true" />
            <span>Kelola Paket &amp; Portofolio Saya</span>
          </Link>
        )}
      </div>

      {/* Bento Studio Hero Header */}
      <BentoCard className="p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-[62ch]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4 font-bold">
                {kreator.kategori?.nama || "Jasa Kreatif Lokal"}
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[var(--color-rule)] bg-[var(--color-paper-2)] caption-4 font-semibold text-[var(--color-ink-2)]">
                <MapPin size={13} weight="fill" aria-hidden="true" className="text-[var(--color-accent)]" />
                <span>{kreator.lokasi?.nama || "Kota Semarang"}</span>
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full border caption-4 font-bold",
                  kreator.kapasitasTersedia
                    ? "border-[var(--color-success)] bg-[var(--color-success-subtle)] text-[var(--color-success)]"
                    : "border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-muted)]"
                )}
              >
                <CalendarCheck
                  size={14}
                  weight={kreator.kapasitasTersedia ? "fill" : "regular"}
                  aria-hidden="true"
                />
                <span>
                  {kreator.kapasitasTersedia ? "Slot Proyek Tersedia" : "Slot Minggu Ini Penuh"}
                </span>
              </span>
            </div>

            <h1 className="heading-2 text-[var(--color-ink)]">{kreator.namaStudio}</h1>
            <p className="body-3 text-[var(--color-ink-2)]">{kreator.bio}</p>
          </div>

          <dl className="grid grid-cols-3 gap-4 rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-2)]/70 p-4 sm:p-5 shrink-0">
            <div>
              <dt className="caption-4">Rating UMKM</dt>
              <dd className="heading-4 font-mono num text-[var(--color-ink)] inline-flex items-center gap-1 mt-1">
                <Star size={18} weight="fill" className="text-[var(--color-amber)]" aria-hidden="true" />
                <span>{kreator.ratingHistori.toFixed(1)}</span>
              </dd>
            </div>
            <div className="border-l border-[var(--color-rule)] pl-4">
              <dt className="caption-4">Proyek selesai</dt>
              <dd className="heading-4 font-mono num text-[var(--color-success)] mt-1">
                {totalSelesai}
              </dd>
            </div>
            <div className="border-l border-[var(--color-rule)] pl-4">
              <dt className="caption-4">Estimasi mulai</dt>
              <dd className="title-1 font-mono num text-[var(--color-ink)] mt-1">
                {kreator.estimasiHari} hr
              </dd>
            </div>
          </dl>
        </div>
      </BentoCard>

      {/* Main 12-Col Layout: Left (Packages, Portfolio, Reviews) + Right (Sticky Collaboration Dock) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-8">
          {/* 1. Paket Layanan Siap Pesan */}
          <section aria-labelledby="studio-packages-heading" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Package size={20} weight="duotone" className="text-[var(--color-accent)]" aria-hidden="true" />
                <h2 id="studio-packages-heading" className="title-1 text-[var(--color-ink)]">
                  Paket Layanan Siap Kolaborasi ({packages.length})
                </h2>
              </div>
              {packages.length > 1 && (
                <span className="caption-4">Klik kartu untuk memilih paket</span>
              )}
            </div>

            {packages.length === 0 ? (
              <div className="surface-card p-5 space-y-2">
                <p className="body-4 font-bold text-[var(--color-ink)]">
                  Tarif Kustom Mulai {formatRupiah(kreator.hargaMulai)}
                </p>
                <p className="body-6 text-[var(--color-ink-2)]">
                  Studio ini melayani brief sesuai kebutuhan spesifik produk Anda dengan estimasi
                  standar {kreator.estimasiHari} hari kerja.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {packages.map((pkg) => {
                  const selected = selectedPackage?.id === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedPkgId(pkg.id)}
                      aria-pressed={selected}
                      className={cn(
                        "w-full text-left rounded-2xl border p-5 cursor-pointer transition-colors space-y-3",
                        selected
                          ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)]/45 shadow-[var(--shadow-elevated)]"
                          : "border-[var(--color-rule)] bg-[var(--color-paper-elevated)] hover:border-[var(--color-rule-2)]"
                      )}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="title-2 text-[var(--color-ink)]">{pkg.judul}</h3>
                            {selected && (
                              <span className="px-2 py-0.5 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-ink)] text-[11px] font-bold">
                                Dipilih
                              </span>
                            )}
                          </div>
                          {pkg.deskripsi && (
                            <p className="body-6 text-[var(--color-ink-2)]">{pkg.deskripsi}</p>
                          )}
                        </div>
                        <p className="title-1 font-mono font-extrabold num text-[var(--color-accent)] shrink-0">
                          {formatRupiah(pkg.harga)}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3 caption-4">
                        <span className="font-semibold text-[var(--color-ink)]">
                          Hasil: {pkg.deliverables}
                        </span>
                        <span className="font-mono num text-[var(--color-ink-2)] shrink-0">
                          {pkg.estimasiHari} hari kerja · {pkg.jumlahRevisi}x revisi
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* 2. Galeri Portofolio Karya (Klik untuk Lightbox) */}
          <section aria-labelledby="studio-portfolio-heading" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 id="studio-portfolio-heading" className="title-1 text-[var(--color-ink)]">
                Portofolio Karya Nyata ({portfolio.length})
              </h2>
              {portfolio.length > 0 && (
                <span className="caption-4">Klik foto untuk tampilan layar penuh</span>
              )}
            </div>

            {portfolio.length === 0 ? (
              <div className="surface-card p-6 body-6 text-[var(--color-muted)]">
                Studio ini sedang memperbarui unggahan galeri portofolionya.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {portfolio.map((item, idx) => {
                  const isUpload = item.gambar.startsWith("/uploads/");
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      className="group surface-interactive overflow-hidden text-left cursor-pointer flex flex-col"
                    >
                      <div className="relative aspect-[4/3] w-full bg-[var(--color-paper-2)] overflow-hidden">
                        <Image
                          src={item.gambar}
                          alt={item.judul}
                          fill
                          unoptimized={isUpload}
                          sizes="(min-width: 1024px) 28vw, (min-width: 640px) 46vw, 100vw"
                          className="object-cover card-media-img"
                        />
                        <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg fx-glass-sheen text-white text-xs font-semibold opacity-90 group-hover:opacity-100 transition-opacity">
                          <ArrowsOutSimple size={13} weight="bold" aria-hidden="true" />
                          <span>Perbesar</span>
                        </span>
                      </div>
                      <div className="p-4 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="body-4 font-bold text-[var(--color-ink)] truncate">
                            {item.judul}
                          </p>
                          <span className="caption-4 font-mono num shrink-0">{item.tahun}</span>
                        </div>
                        {item.ringkasan && (
                          <p className="caption-4 text-[var(--color-ink-2)] line-clamp-2">
                            {item.ringkasan}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* 3. Ulasan Kerja Tercatat dari UMKM */}
          <section aria-labelledby="studio-reviews-heading" className="space-y-4">
            <h2 id="studio-reviews-heading" className="title-1 text-[var(--color-ink)]">
              Ulasan Kolaborasi UMKM ({ulasan.length})
            </h2>

            {ulasan.length === 0 ? (
              <div className="surface-card p-6 body-6 text-[var(--color-muted)]">
                Belum ada ulasan tertulis yang dipublikasikan. Jadilah UMKM pertama yang
                berkolaborasi dengan studio ini.
              </div>
            ) : (
              <ul className="space-y-3">
                {ulasan.map((rev) => (
                  <li key={rev.id} className="surface-card p-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {rev.umkm?.slug ? (
                          <Link
                            href={`/etalase/${rev.umkm.slug}`}
                            className="body-4 font-bold text-[var(--color-ink)] hover:text-[var(--color-accent)] no-underline"
                          >
                            {rev.umkm.namaUsaha}
                          </Link>
                        ) : (
                          <span className="body-4 font-bold text-[var(--color-ink)]">
                            {rev.umkm?.namaUsaha || "UMKM Semarang"}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--color-amber-subtle)] text-[var(--color-amber)] caption-4 font-mono font-bold num">
                          <Star size={12} weight="fill" aria-hidden="true" />
                          {rev.rating.toFixed(1)}
                        </span>
                      </div>
                      <time className="caption-4 font-mono num">
                        {new Date(rev.dicatatPada).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </time>
                    </div>
                    <p className="body-6 text-[var(--color-ink-2)]">
                      {rev.catatan || "Kolaborasi diselesaikan tepat waktu sesuai kesepakatan."}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right 5 Cols: Sticky Collaboration Dock with Strict Verification & Role Gating */}
        <aside className="lg:col-span-5 lg:sticky lg:top-[88px]">
          <BentoCard className="p-6 space-y-5 border-[var(--color-rule-2)] shadow-[var(--shadow-elevated)]">
            <div className="pb-4 border-b border-[var(--color-rule)] space-y-1.5">
              <span className="caption-4 font-mono uppercase tracking-wider text-[var(--color-accent)] font-bold">
                Ringkasan Kolaborasi
              </span>
              <h2 className="title-1 text-[var(--color-ink)]">{activeJudul}</h2>
              <div className="flex items-baseline justify-between gap-2 pt-1">
                <span className="heading-3 font-mono font-extrabold num text-[var(--color-ink)]">
                  {formatRupiah(activeHarga)}
                </span>
                <span className="inline-flex items-center gap-1 caption-4 font-mono num text-[var(--color-ink-2)]">
                  <Clock size={14} weight="bold" aria-hidden="true" />
                  <span>Estimasi {activeHari} hari kerja</span>
                </span>
              </div>
              <p className="caption-4 text-[var(--color-ink-2)] pt-1">{activeDeliverables}</p>
            </div>

            {/* Role & Verification Gated Primary Actions */}
            {userRole === "UMKM" && umkmVerificationStatus === "TERVERIFIKASI" ? (
              <div className="space-y-2.5">
                <Link
                  href={briefPrefillHref}
                  className="btn btn--primary min-h-[46px] w-full justify-center no-underline"
                >
                  <span>Ajukan Brief dengan Paket Ini</span>
                  <ArrowRight size={16} weight="bold" className="m-arrow" aria-hidden="true" />
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--secondary min-h-[44px] w-full justify-center no-underline"
                >
                  <WhatsappLogo size={18} weight="fill" className="text-[var(--color-success)]" aria-hidden="true" />
                  <span>Konsultasi Langsung via WhatsApp</span>
                </a>
              </div>
            ) : userRole === "UMKM" && umkmVerificationStatus !== "TERVERIFIKASI" ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-[var(--color-amber)] bg-[var(--color-amber-subtle)] p-4 space-y-1.5">
                  <p className="body-5 font-bold text-[var(--color-amber)] inline-flex items-center gap-1.5">
                    <WarningCircle size={16} weight="fill" aria-hidden="true" />
                    <span>
                      Akun UMKM Berstatus {umkmVerificationStatus || "MENUNGGU"}
                    </span>
                  </p>
                  <p className="caption-4 text-[var(--color-ink-2)]">
                    Pengajuan brief resmi dibuka otomatis setelah kurator memverifikasi profil usaha
                    Anda. Anda tetap bisa bertanya awal melalui WhatsApp.
                  </p>
                </div>
                <Link
                  href="/menunggu-verifikasi"
                  className="btn btn--primary min-h-[44px] w-full justify-center no-underline"
                >
                  <span>Lihat Status Kurasi Usaha</span>
                  <ArrowRight size={15} weight="bold" aria-hidden="true" />
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--secondary min-h-[42px] w-full justify-center no-underline"
                >
                  <WhatsappLogo size={17} weight="fill" className="text-[var(--color-success)]" aria-hidden="true" />
                  <span>Tanya Awal via WhatsApp</span>
                </a>
              </div>
            ) : userRole === null ? (
              <div className="space-y-2.5">
                <Link
                  href="/daftar?peran=UMKM"
                  className="btn btn--primary min-h-[46px] w-full justify-center no-underline"
                >
                  <Storefront size={17} weight="bold" aria-hidden="true" />
                  <span>Daftar UMKM untuk Mulai Kolaborasi</span>
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/masuk"
                    className="btn btn--secondary min-h-[42px] justify-center no-underline"
                  >
                    <span>Masuk Akun</span>
                  </Link>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--secondary min-h-[42px] justify-center no-underline"
                  >
                    <WhatsappLogo size={16} weight="fill" className="text-[var(--color-success)]" aria-hidden="true" />
                    <span>Tanya WA</span>
                  </a>
                </div>
              </div>
            ) : isOwnStudio ? (
              <div className="space-y-2.5">
                <p className="caption-4 text-[var(--color-ink-2)]">
                  Ini adalah tampilan publik studio Anda sebagaimana dilihat oleh pelaku UMKM
                  Semarang.
                </p>
                <Link
                  href="/kreator?tab=studio"
                  className="btn btn--primary min-h-[44px] w-full justify-center no-underline"
                >
                  <span>Ubah Paket Layanan &amp; Portofolio</span>
                  <ArrowRight size={15} weight="bold" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-2">
                <p className="caption-4 text-[var(--color-ink-2)]">
                  Anda sedang masuk sebagai <strong>{userRole}</strong>. Pengajuan brief kolaborasi
                  khusus untuk akun pemilik UMKM terverifikasi.
                </p>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--secondary btn--sm w-full justify-center no-underline"
                >
                  <WhatsappLogo size={16} weight="fill" className="text-[var(--color-success)]" aria-hidden="true" />
                  <span>Hubungi Studio via WhatsApp</span>
                </a>
              </div>
            )}

            {/* 0% Commission Guarantees */}
            <div className="pt-4 border-t border-[var(--color-rule)] space-y-2.5">
              <p className="caption-4 font-bold text-[var(--color-ink)] inline-flex items-center gap-1.5">
                <ShieldCheck size={15} weight="fill" className="text-[var(--color-success)]" aria-hidden="true" />
                <span>Jaminan Kolaborasi 0% Komisi</span>
              </p>
              <ul className="space-y-2">
                {GUARANTEES.map((g) => (
                  <li key={g} className="flex items-start gap-2 caption-4 text-[var(--color-ink-2)]">
                    <CheckCircle
                      size={14}
                      weight="fill"
                      className="text-[var(--color-success)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          </BentoCard>
        </aside>
      </div>

      {/* Portfolio Fullscreen Lightbox Modal (Size LG + Keyboard Arrows) */}
      <DialogModal
        open={activePortfolio !== null}
        onClose={() => setLightboxIdx(null)}
        size="lg"
        title={activePortfolio ? activePortfolio.judul : "Pratinjau Karya"}
        description={
          activePortfolio && lightboxIdx !== null
            ? `Karya 0${lightboxIdx + 1} dari 0${portfolio.length} · Tahun ${activePortfolio.tahun}`
            : undefined
        }
      >
        {activePortfolio && lightboxIdx !== null && (
          <div className="space-y-4">
            <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-[var(--color-paper-2)] border border-[var(--color-rule)]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activePortfolio.id}
                  initial={prefersReduced ? false : { opacity: 0.85 }}
                  animate={{ opacity: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0.85 }}
                  transition={{ duration: prefersReduced ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <Image
                    src={activePortfolio.gambar}
                    alt={activePortfolio.judul}
                    fill
                    unoptimized={activePortfolio.gambar.startsWith("/uploads/")}
                    sizes="(min-width: 1024px) 52rem, 94vw"
                    className="object-cover"
                  />
                </motion.div>
              </AnimatePresence>

              {portfolio.length > 1 && (
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between pointer-events-none">
                  <button
                    type="button"
                    aria-label="Karya sebelumnya"
                    onClick={() =>
                      setLightboxIdx((lightboxIdx - 1 + portfolio.length) % portfolio.length)
                    }
                    className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full fx-glass-sheen text-white cursor-pointer"
                  >
                    <CaretLeft size={18} weight="bold" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Karya berikutnya"
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % portfolio.length)}
                    className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full fx-glass-sheen text-white cursor-pointer"
                  >
                    <CaretRight size={18} weight="bold" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            {activePortfolio.ringkasan && (
              <p className="body-5 text-[var(--color-ink-2)]">{activePortfolio.ringkasan}</p>
            )}
          </div>
        )}
      </DialogModal>
    </div>
  );
}

