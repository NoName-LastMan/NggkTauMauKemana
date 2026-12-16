"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowClockwise,
  ArrowRight,
  CheckCircle,
  Clock,
  Compass,
  EnvelopeSimple,
  Lightning,
  MapPin,
  Palette,
  ShieldCheck,
  SignOut,
  Storefront,
  Tag,
  WarningCircle,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { ResubmitVerificationForm } from "@/components/auth/ResubmitVerificationForm";
import { clientApiFetch } from "@/lib/client-api";
import { cn } from "@/lib/cn";

export interface VerificationOnboardingProps {
  peran: "UMKM" | "KREATOR";
  status: "MENUNGGU" | "TERVERIFIKASI" | "DITOLAK";
  namaPemilik: string;
  email: string;
  namaEntitas: string;
  deskripsi: string;
  kategoriNama: string;
  lokasiNama: string;
  kontak: string;
  catatanAdmin: string | null;
}

const PREP_ITEMS: Record<"UMKM" | "KREATOR", Array<{ id: string; title: string; detail: string }>> = {
  UMKM: [
    {
      id: "foto",
      title: "Catat kebutuhan peningkatan visual usahamu",
      detail: "Tentukan apakah prioritas saat ini foto produk, logo & kemasan, atau video promosi.",
    },
    {
      id: "harga",
      title: "Siapkan perkiraan anggaran & target hari selesai",
      detail: "Membantu kreator lokal mengirim proposal yang pas dengan 0% potongan komisi.",
    },
    {
      id: "tema",
      title: "Pastikan nomor WhatsApp aktif untuk koordinasi",
      detail: "Setelah memilih kreator atau paket jasa, diskusi dan serah terima file berlangsung langsung via WA.",
    },
  ],
  KREATOR: [
    {
      id: "porto",
      title: "Siapkan minimal 3 karya portofolio terbaik",
      detail: "Foto produk, desain kemasan, atau video promosi untuk meningkatkan skor kecocokan SAW.",
    },
    {
      id: "paket",
      title: "Rancang paket layanan dan estimasi hari kerja",
      detail: "Cantumkan hasil yang diserahkan dan batas revisi agar UMKM yakin memesan jasa Anda.",
    },
    {
      id: "wa",
      title: "Pastikan nomor WhatsApp aktif menerima brief",
      detail: "Anda dapat mengajukan penawaran langsung ke Brief Terbuka UMKM begitu akun aktif.",
    },
  ],
};

const QUICK_DEMO_WORKSPACES = [
  {
    label: "Kokpit UMKM (Demo)",
    sub: "Kedai Kopi & Roti Senja",
    email: "andi@kopisenja.id",
    dest: "/umkm",
    icon: Storefront,
  },
  {
    label: "Studio Kreator (Demo)",
    sub: "Studio Karsa Foto Produk",
    email: "rina@studiokarsa.id",
    dest: "/kreator",
    icon: Palette,
  },
  {
    label: "Panel Kurator Admin",
    sub: "Tinjau dan setujui pendaftaran ini",
    email: "admin@pasarlokal.id",
    dest: "/admin",
    icon: ShieldCheck,
  },
];

export function VerificationOnboardingClient({
  peran,
  status,
  namaPemilik,
  email,
  namaEntitas,
  deskripsi,
  kategoriNama,
  lokasiNama,
  kontak,
  catatanAdmin,
}: VerificationOnboardingProps) {
  const router = useRouter();
  const reduced = Boolean(useReducedMotion());

  const [checkedIds, setCheckedIds] = React.useState<Record<string, boolean>>({
    [PREP_ITEMS[peran][0].id]: true,
  });
  const [refreshing, setRefreshing] = React.useState(false);
  const [refreshNotice, setRefreshNotice] = React.useState<string | null>(null);
  const [busyDemoEmail, setBusyDemoEmail] = React.useState<string | null>(null);
  const [loggingOut, setLoggingOut] = React.useState(false);

  const RoleIcon = peran === "UMKM" ? Storefront : Palette;
  const workspaceHref = peran === "UMKM" ? "/umkm" : "/kreator";
  const checklist = PREP_ITEMS[peran];
  const completedPrepCount = checklist.filter((item) => checkedIds[item.id]).length;

  function togglePrepItem(id: string) {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleRefreshStatus() {
    setRefreshing(true);
    setRefreshNotice(null);
    router.refresh();
    window.setTimeout(() => {
      setRefreshing(false);
      setRefreshNotice("Status terbaru berhasil diperiksa dari server.");
    }, 450);
  }

  async function handleSwitchDemoWorkspace(demoEmail: string, dest: string) {
    setBusyDemoEmail(demoEmail);
    try {
      await clientApiFetch(
        "/api/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ email: demoEmail, password: "LokalPintar2026!" }),
        },
        "Gagal beralih ke akun demo."
      );
      router.push(dest);
      router.refresh();
    } catch {
      setBusyDemoEmail(null);
    }
  }

  async function handleLogoutAndSwitch() {
    setLoggingOut(true);
    try {
      await clientApiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Proceed to login page if session expired
    }
    router.push("/masuk");
    router.refresh();
  }

  const steps = [
    {
      num: "01",
      title: "Akun dan Profil Terdaftar",
      desc: "Data identitas, kategori usaha, dan kontak WhatsApp telah tersimpan.",
      state: "done" as const,
      badge: "Selesai",
    },
    {
      num: "02",
      title: "Kurasi Tim Semarang",
      desc:
        status === "TERVERIFIKASI"
          ? "Keaslian profil usaha atau studio telah disetujui oleh kurator kota."
          : status === "DITOLAK"
            ? "Kurator memberikan catatan perbaikan sebelum profil ditayangkan."
            : "Pemeriksaan keaslian usaha lokal agar direktori warga bebas akun fiktif.",
      state:
        status === "TERVERIFIKASI"
          ? ("done" as const)
          : status === "DITOLAK"
            ? ("attention" as const)
            : ("active" as const),
      badge:
        status === "TERVERIFIKASI"
          ? "Disetujui"
          : status === "DITOLAK"
            ? "Perlu Revisi"
            : "Sedang Ditinjau",
    },
    {
      num: "03",
      title: "Dashboard dan Etalase Publik",
      desc: "Akses penuh Kokpit Bento, Studio Tema Toko, Kalkulator SAW, dan Bursa Jasa.",
      state: status === "TERVERIFIKASI" ? ("done" as const) : ("upcoming" as const),
      badge: status === "TERVERIFIKASI" ? "Aktif Sekarang" : "Segera Terbuka",
    },
  ];

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0.94, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="halo-shell"
    >
      {/* Top Attitude Architectural Halo Header */}
      <div className="halo-stage px-6 pt-6 pb-12 sm:px-9 sm:pt-8 sm:pb-14">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            className={cn(
              "halo-pill-ctrl inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold",
              status === "TERVERIFIKASI" && "text-[var(--color-on-navy)]",
              status === "DITOLAK" && "text-[var(--att-rose)]",
              status === "MENUNGGU" && "text-[var(--att-rose)]"
            )}
          >
            {status === "TERVERIFIKASI" ? (
              <CheckCircle size={15} weight="fill" aria-hidden="true" />
            ) : status === "DITOLAK" ? (
              <WarningCircle size={15} weight="fill" aria-hidden="true" />
            ) : (
              <Clock size={15} weight="fill" aria-hidden="true" />
            )}
            <span>
              {status === "TERVERIFIKASI"
                ? "Verifikasi Disetujui (Mitra Resmi)"
                : status === "DITOLAK"
                  ? "Verifikasi Memerlukan Penyesuaian"
                  : "Pendaftaran Berhasil, Menunggu Kurasi"}
            </span>
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefreshStatus}
              disabled={refreshing}
              className="halo-pill-ctrl inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold hover:bg-[var(--color-navy-surface-2)] transition-colors cursor-pointer"
            >
              <ArrowClockwise
                size={14}
                weight="bold"
                className={cn(refreshing && "animate-spin")}
                aria-hidden="true"
              />
              <span>{refreshing ? "Memeriksa..." : "Cek Status"}</span>
            </button>

            <button
              type="button"
              onClick={handleLogoutAndSwitch}
              disabled={loggingOut}
              className="halo-pill-ctrl inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold hover:bg-[var(--color-navy-surface-2)] transition-colors cursor-pointer"
            >
              <SignOut size={14} weight="bold" aria-hidden="true" />
              <span>{loggingOut ? "Keluar..." : "Ganti Akun"}</span>
            </button>
          </div>
        </div>

        <div className="mt-7 max-w-3xl space-y-2.5">
          <h1 className="heading-2 text-[var(--color-on-navy)]">
            {status === "TERVERIFIKASI"
              ? `Selamat, ${namaEntitas} resmi aktif.`
              : status === "DITOLAK"
                ? `Lengkapi profil ${namaEntitas}.`
                : `Selamat bergabung, ${namaEntitas}.`}
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-on-navy-muted)] leading-relaxed max-w-[62ch]">
            {status === "TERVERIFIKASI"
              ? "Profil Anda telah melewati kurasi keaslian Kota Semarang dan kini siap mengelola etalase publik maupun kolaborasi ekosistem."
              : status === "DITOLAK"
                ? "Kurator kami telah meninjau pendaftaran Anda dan menyertakan catatan perbaikan singkat di bawah agar akun dapat segera disetujui."
                : `Halo ${namaPemilik}, pendaftaran akun ${peran === "UMKM" ? "UMKM" : "Kreator Lokal"} Anda sudah kami terima. Kurator sedang meninjau data agar ekosistem Pasar Lokal Pintar tetap jujur dan 0% komisi.`}
          </p>
        </div>
      </div>

      {/* Rising White Onboarding Sheet */}
      <div className="halo-sheet relative z-10 -mt-6 p-6 sm:p-8 lg:p-10 space-y-8">
        {refreshNotice ? (
          <div
            role="status"
            className="rounded-[16px] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] px-4 py-3 text-xs sm:text-sm font-medium text-[var(--color-ink)] flex items-center justify-between gap-3"
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle size={17} weight="fill" className="text-[var(--color-accent)] shrink-0" />
              <span>{refreshNotice}</span>
            </span>
            <button
              type="button"
              onClick={() => setRefreshNotice(null)}
              className="text-xs font-bold text-[var(--color-accent)] cursor-pointer"
            >
              Tutup
            </button>
          </div>
        ) : null}

        {/* 3-Step Visual Verification Timeline (Tinted Wells, No Nested Borders) */}
        <section aria-label="Tahapan verifikasi mitra" className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {steps.map((step) => {
            const isDone = step.state === "done";
            const isActive = step.state === "active";
            const isAttention = step.state === "attention";
            return (
              <div
                key={step.num}
                className={cn(
                  "rounded-[18px] p-4 sm:p-5 flex flex-col justify-between gap-3 border",
                  isDone
                    ? "border-[var(--color-rule)] bg-[var(--color-accent-subtle)]"
                    : isActive
                      ? "border-[var(--color-accent)] bg-[var(--color-paper-elevated)] shadow-[var(--shadow-card)]"
                      : isAttention
                        ? "border-[var(--color-error)] bg-[var(--color-error-subtle)]"
                        : "border-[var(--color-rule)] bg-[var(--color-paper)]"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex h-8 w-8 items-center justify-center rounded-full font-mono text-xs font-bold",
                      isDone || isActive
                        ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                        : isAttention
                          ? "bg-[var(--color-error)] text-[var(--color-accent-ink)]"
                          : "bg-[var(--color-paper-2)] text-[var(--color-muted)]"
                    )}
                  >
                    {isDone ? <CheckCircle size={17} weight="fill" /> : step.num}
                  </span>

                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      isDone
                        ? "bg-[var(--color-paper-elevated)] text-[var(--color-accent)]"
                        : isActive
                          ? "bg-[var(--att-midnight)] text-[var(--att-rose)]"
                          : isAttention
                            ? "bg-[var(--color-paper-elevated)] text-[var(--color-error)]"
                            : "bg-[var(--color-paper-2)] text-[var(--color-muted)]"
                    )}
                  >
                    {isActive ? <Clock size={12} weight="fill" aria-hidden="true" /> : null}
                    <span>{step.badge}</span>
                  </span>
                </div>

                <div className="space-y-1">
                  <h2 className="title-3 text-[var(--color-ink)]">{step.title}</h2>
                  <p className="caption-2 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </section>

        {/* Main 12-Col Bento Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {status === "TERVERIFIKASI" ? (
              <div className="rounded-[22px] border border-[var(--color-rule-2)] bg-[var(--color-accent-subtle)] p-6 sm:p-7 space-y-5">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent)] px-3 py-1 text-xs font-bold text-[var(--color-accent-ink)]">
                    <CheckCircle size={13} weight="fill" aria-hidden="true" />
                    <span>Siap Digunakan</span>
                  </span>
                  <h2 className="heading-4 text-[var(--color-ink)]">
                    Ruang Kerja {peran === "UMKM" ? "Kokpit UMKM" : "Studio Kreator"} Telah Terbuka
                  </h2>
                  <p className="body-6 text-[var(--color-ink-2)] leading-relaxed">
                    Semua fitur pemesanan paket jasa, bursa brief terbuka, perbandingan SAW, dan
                    kesepakatan kerja 0% komisi kini aktif sepenuhnya untuk{" "}
                    <strong>{namaEntitas}</strong>.
                  </p>
                </div>

                <Link
                  href={workspaceHref}
                  className="halo-cta-pill w-full sm:w-fit min-h-[54px] rounded-full no-underline pl-6 pr-2 py-2 inline-flex items-center justify-between gap-4"
                >
                  <span className="font-display text-[15px] font-bold">
                    Masuk ke Ruang Kerja Sekarang
                  </span>
                  <span className="halo-cta-orb flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
                    <ArrowRight size={18} weight="bold" aria-hidden="true" />
                  </span>
                </Link>
              </div>
            ) : status === "DITOLAK" ? (
              <div className="rounded-[22px] border border-[var(--color-rule)] bg-[var(--color-paper-elevated)] p-6 space-y-5">
                {catatanAdmin ? (
                  <div className="rounded-[16px] border border-[var(--color-error)] bg-[var(--color-error-subtle)] p-4 space-y-1">
                    <p className="text-xs font-bold text-[var(--color-error)]">
                      Catatan Kurator Semarang
                    </p>
                    <p className="text-sm font-medium text-[var(--color-ink)]">{catatanAdmin}</p>
                  </div>
                ) : null}

                <ResubmitVerificationForm
                  peran={peran}
                  initialNama={namaEntitas}
                  initialDeskripsi={deskripsi}
                  initialKontak={kontak}
                />
              </div>
            ) : (
              <div className="rounded-[22px] border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="title-2 text-[var(--color-ink)]">
                      Persiapan Cepat Sambil Menunggu Kurasi
                    </h2>
                    <p className="caption-2 mt-0.5">
                      Centang panduan persiapan agar saat akun aktif Anda siap langsung tampil
                      maksimal.
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--color-paper-elevated)] border border-[var(--color-rule)] px-3 py-1 font-mono text-xs font-bold text-[var(--color-accent)] num">
                    {completedPrepCount}/{checklist.length} siap
                  </span>
                </div>

                <div className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
                  {checklist.map((item) => {
                    const checked = Boolean(checkedIds[item.id]);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => togglePrepItem(item.id)}
                        className="w-full text-left py-3.5 px-1 flex items-start gap-3 cursor-pointer transition-colors hover:bg-[var(--color-paper-elevated)]"
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                            checked
                              ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                              : "border-[var(--color-rule-2)] bg-[var(--color-paper-elevated)]"
                          )}
                        >
                          {checked ? <CheckCircle size={14} weight="bold" /> : null}
                        </span>
                        <span className="min-w-0 space-y-0.5">
                          <span
                            className={cn(
                              "block font-display text-sm font-bold",
                              checked ? "text-[var(--color-accent)]" : "text-[var(--color-ink)]"
                            )}
                          >
                            {item.title}
                          </span>
                          <span className="block caption-2 leading-relaxed">{item.detail}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link href="/jasa" className="btn btn--primary btn--sm no-underline">
                    <Storefront size={16} weight="duotone" aria-hidden="true" />
                    <span>Lihat Katalog Jasa</span>
                  </Link>
                  <Link href="/#cara-kerja" className="btn btn--secondary btn--sm no-underline">
                    <Compass size={16} weight="duotone" className="text-[var(--color-accent)]" aria-hidden="true" />
                    <span>Pelajari Alur Kerja</span>
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Right Column (5 cols): Flat Identity Summary + Quick Demo Switcher */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-[22px] bg-[var(--surface-bento-dark)] text-[var(--color-on-navy)] p-5 sm:p-6 border border-[var(--color-navy-rule)] space-y-4">
              <div className="flex items-start gap-3 min-w-0">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[var(--color-accent)] text-[var(--color-accent-ink)]">
                  <RoleIcon size={22} weight="duotone" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--att-rose)]">
                    Profil {peran === "UMKM" ? "Mitra UMKM" : "Kreator Lokal"}
                  </p>
                  <h3 className="title-2 text-[var(--color-on-navy)] truncate">{namaEntitas}</h3>
                </div>
              </div>

              <dl className="grid grid-cols-1 gap-2.5 pt-3 border-t border-[var(--color-navy-rule)] text-xs">
                <div className="flex items-center justify-between gap-3">
                  <dt className="inline-flex items-center gap-1.5 text-[var(--color-on-navy-muted)]">
                    <EnvelopeSimple size={14} aria-hidden="true" />
                    <span>Pemilik dan Email</span>
                  </dt>
                  <dd className="font-medium text-[var(--color-on-navy)] truncate max-w-[60%] text-right">
                    {namaPemilik} ({email})
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <dt className="inline-flex items-center gap-1.5 text-[var(--color-on-navy-muted)]">
                    <Tag size={14} aria-hidden="true" />
                    <span>Kategori</span>
                  </dt>
                  <dd className="font-semibold text-[var(--att-rose)]">{kategoriNama}</dd>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <dt className="inline-flex items-center gap-1.5 text-[var(--color-on-navy-muted)]">
                    <MapPin size={14} aria-hidden="true" />
                    <span>Wilayah</span>
                  </dt>
                  <dd className="font-medium text-[var(--color-on-navy)]">{lokasiNama}</dd>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <dt className="inline-flex items-center gap-1.5 text-[var(--color-on-navy-muted)]">
                    <WhatsappLogo size={14} aria-hidden="true" />
                    <span>WhatsApp</span>
                  </dt>
                  <dd className="font-mono font-medium text-[var(--color-on-navy)] num">
                    {kontak || "-"}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-[22px] border border-[var(--color-rule)] bg-[var(--color-paper-elevated)] p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="title-4 text-[var(--color-ink)]">
                  Ingin Mencoba Dashboard Sekarang?
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-accent-subtle)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-accent)]">
                  <Lightning size={12} weight="fill" aria-hidden="true" />
                  <span>Demo</span>
                </span>
              </div>
              <p className="caption-2 leading-relaxed">
                Sambil menunggu kurasi akun baru ini, masuk ke salah satu ruang kerja contoh atau
                tinjau lewat Panel Admin:
              </p>

              <div className="space-y-2">
                {QUICK_DEMO_WORKSPACES.map((item) => {
                  const Icon = item.icon;
                  const isBusy = busyDemoEmail === item.email;
                  return (
                    <button
                      key={item.email}
                      type="button"
                      disabled={Boolean(busyDemoEmail)}
                      onClick={() => handleSwitchDemoWorkspace(item.email, item.dest)}
                      className="group w-full rounded-[14px] border border-[var(--color-rule)] bg-[var(--color-paper)] hover:bg-[var(--color-accent-subtle)] hover:border-[var(--color-accent)] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer disabled:opacity-55"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[var(--color-paper-elevated)] text-[var(--color-accent)] border border-[var(--color-rule)]">
                          <Icon size={16} weight="duotone" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs font-bold text-[var(--color-ink)] truncate">
                            {isBusy ? "Membuka ruang kerja..." : item.label}
                          </span>
                          <span className="block text-xs text-[var(--color-muted)] truncate">
                            {item.sub}
                          </span>
                        </span>
                      </span>
                      <ArrowRight
                        size={15}
                        weight="bold"
                        className="m-arrow text-[var(--color-accent)] shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
